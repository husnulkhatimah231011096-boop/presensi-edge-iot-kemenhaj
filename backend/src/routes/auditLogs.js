const express = require('express');
const pool = require('../db');
const { isDateOnly } = require('../utils/validators');
const { parsePagination } = require('../utils/pagination');

const router = express.Router();

// GET /api/audit-logs (alias: GET /api/audit)
router.get('/', async (req, res, next) => {
  try {
    const { event_id, employee_id, action_type, start_date, end_date, search } = req.query;

    const pagination = parsePagination(req.query);
    if (pagination.error) {
      return res.status(400).json({
        status: 'ERROR',
        error: { code: 'VALIDATION_ERROR', message: pagination.error },
      });
    }

    const where = [];
    const params = [];

    if (event_id) {
      where.push('al.event_id = ?');
      params.push(String(event_id).trim());
    }

    if (employee_id) {
      where.push('al.employee_id = ?');
      params.push(String(employee_id).trim());
    }

    if (action_type) {
      where.push('al.action_type = ?');
      params.push(String(action_type).trim());
    }

    if (start_date) {
      if (!isDateOnly(start_date)) {
        return res.status(400).json({
          status: 'ERROR',
          error: { code: 'VALIDATION_ERROR', message: 'start_date harus berformat YYYY-MM-DD' },
        });
      }
      where.push('al.created_at >= ?');
      params.push(`${start_date} 00:00:00`);
    }

    if (end_date) {
      if (!isDateOnly(end_date)) {
        return res.status(400).json({
          status: 'ERROR',
          error: { code: 'VALIDATION_ERROR', message: 'end_date harus berformat YYYY-MM-DD' },
        });
      }
      where.push('al.created_at < DATE_ADD(?, INTERVAL 1 DAY)');
      params.push(`${end_date} 00:00:00`);
    }

    if (search) {
      const pola = `%${String(search).trim()}%`;
      where.push(
        '(al.reason LIKE ? OR e.full_name LIKE ? OR al.employee_id LIKE ? OR al.admin_name LIKE ?)'
      );
      params.push(pola, pola, pola, pola);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM audit_logs al
       JOIN employees e ON e.employee_id = al.employee_id
       ${whereSql}`,
      params
    );

    const [rows] = await pool.execute(
      `SELECT
         al.id,
         al.event_id,
         al.employee_id,
         e.full_name,
         e.employment_status,
         al.action_type,
         al.reason,
         al.admin_name,
         al.created_at,
         a.attendance_type,
         a.device_timestamp
       FROM audit_logs al
       JOIN employees e ON e.employee_id = al.employee_id
       LEFT JOIN attendance_logs a ON a.event_id = al.event_id
       ${whereSql}
       ORDER BY al.created_at DESC, al.id DESC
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
