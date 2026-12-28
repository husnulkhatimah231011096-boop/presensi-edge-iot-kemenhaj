const express = require('express');
const pool = require('../db');
const { validateAttendancePayload } = require('../utils/attendanceValidator');
const { isDateOnly } = require('../utils/validators');
const { parsePagination } = require('../utils/pagination');

const router = express.Router();

function kirimErrorValidasi(res, errors) {
  return res.status(400).json({
    status: 'ERROR',
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Payload tidak valid',
      details: errors,
    },
  });
}

// POST /api/attendance/sync
// Idempoten berdasarkan event_id: event baru -> 201, event duplikat -> 200
router.post('/sync', async (req, res, next) => {
  const { valid, errors, value } = validateAttendancePayload(req.body);
  if (!valid) {
    return kirimErrorValidasi(res, errors);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // attendance_logs harus di-insert lebih dulu karena audit_logs mereferensikan event_id
    await connection.execute(
      `INSERT INTO attendance_logs
        (event_id, employee_id, attendance_type, auth_method, device_timestamp)
       VALUES (?, ?, ?, ?, ?)`,
      [
        value.event_id,
        value.employee_id,
        value.attendance_type,
        value.auth_method,
        value.device_timestamp,
      ]
    );

    if (value.auth_method === 'ADMIN_OVERRIDE') {
      await connection.execute(
        `INSERT INTO audit_logs (event_id, employee_id, action_type, reason, admin_name)
         VALUES (?, ?, 'ADMIN_OVERRIDE', ?, ?)`,
        [value.event_id, value.employee_id, value.reason, value.admin_name]
      );
    }

    await connection.commit();

    return res.status(201).json({
      status: 'ACK',
      event_id: value.event_id,
      duplicate: false,
    });
  } catch (err) {
    await connection.rollback().catch(() => {});

    // Duplikat event_id berasal dari constraint UNIQUE pada attendance_logs.event_id
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(200).json({
        status: 'ACK',
        event_id: value.event_id,
        duplicate: true,
      });
    }

    // Foreign key gagal: employee_id belum terdaftar di tabel employees
    if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
      return res.status(400).json({
        status: 'ERROR',
        error: {
          code: 'EMPLOYEE_NOT_FOUND',
          message: `Pegawai dengan employee_id ${value.employee_id} tidak terdaftar`,
        },
      });
    }

    return next(err);
  } finally {
    connection.release();
  }
});

// GET /api/attendance
router.get('/', async (req, res, next) => {
  try {
    const {
      employee_id,
      employment_status,
      auth_method,
      attendance_type,
      start_date,
      end_date,
      search,
    } = req.query;

    const pagination = parsePagination(req.query);
    if (pagination.error) {
      return res.status(400).json({
        status: 'ERROR',
        error: { code: 'VALIDATION_ERROR', message: pagination.error },
      });
    }

    const where = [];
    const params = [];

    if (employee_id) {
      where.push('a.employee_id = ?');
      params.push(String(employee_id).trim());
    }

    if (employment_status) {
      if (!['ASN', 'NON_ASN'].includes(employment_status)) {
        return res.status(400).json({
          status: 'ERROR',
          error: {
            code: 'VALIDATION_ERROR',
            message: 'employment_status harus bernilai ASN atau NON_ASN',
          },
        });
      }
      where.push('e.employment_status = ?');
      params.push(employment_status);
    }

    if (auth_method) {
      if (!['FINGERPRINT', 'ADMIN_OVERRIDE'].includes(auth_method)) {
        return res.status(400).json({
          status: 'ERROR',
          error: {
            code: 'VALIDATION_ERROR',
            message: 'auth_method harus bernilai FINGERPRINT atau ADMIN_OVERRIDE',
          },
        });
      }
      where.push('a.auth_method = ?');
      params.push(auth_method);
    }

    if (attendance_type) {
      if (!['MASUK', 'PULANG'].includes(attendance_type)) {
        return res.status(400).json({
          status: 'ERROR',
          error: {
            code: 'VALIDATION_ERROR',
            message: 'attendance_type harus bernilai MASUK atau PULANG',
          },
        });
      }
      where.push('a.attendance_type = ?');
      params.push(attendance_type);
    }

    if (start_date) {
      if (!isDateOnly(start_date)) {
        return res.status(400).json({
          status: 'ERROR',
          error: { code: 'VALIDATION_ERROR', message: 'start_date harus berformat YYYY-MM-DD' },
        });
      }
      where.push('a.device_timestamp >= ?');
      params.push(`${start_date} 00:00:00`);
    }

    if (end_date) {
      if (!isDateOnly(end_date)) {
        return res.status(400).json({
          status: 'ERROR',
          error: { code: 'VALIDATION_ERROR', message: 'end_date harus berformat YYYY-MM-DD' },
        });
      }
      where.push('a.device_timestamp < DATE_ADD(?, INTERVAL 1 DAY)');
      params.push(`${end_date} 00:00:00`);
    }

    if (search) {
      const pola = `%${String(search).trim()}%`;
      where.push('(e.full_name LIKE ? OR a.employee_id LIKE ? OR a.event_id LIKE ?)');
      params.push(pola, pola, pola);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM attendance_logs a
       JOIN employees e ON e.employee_id = a.employee_id
       ${whereSql}`,
      params
    );

    // LIMIT/OFFSET disisipkan setelah divalidasi sebagai bilangan bulat oleh parsePagination
    const [rows] = await pool.execute(
      `SELECT
         a.id,
         a.event_id,
         a.employee_id,
         e.full_name,
         e.employment_status,
         a.attendance_type,
         a.auth_method,
         a.device_timestamp,
         a.server_received_at,
         a.sync_status
       FROM attendance_logs a
       JOIN employees e ON e.employee_id = a.employee_id
       ${whereSql}
       ORDER BY a.device_timestamp DESC, a.id DESC
       LIMIT ${pagination.limit} OFFSET ${pagination.offset}`,
      params
    );

    return res.json({
      data: rows,
      total: countRows[0].total,
      limit: pagination.limit,
      offset: pagination.offset,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
