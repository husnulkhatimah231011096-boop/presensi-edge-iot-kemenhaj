const express = require('express');
const pool = require('../db');
const { parsePagination } = require('../utils/pagination');

const router = express.Router();

function parseIsActive(value) {
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value === 1 || value === 0) return value;
  if (typeof value === 'string') {
    const nilai = value.toLowerCase();
    if (nilai === 'true' || nilai === '1') return 1;
    if (nilai === 'false' || nilai === '0') return 0;
  }
  return null;
}

function parseTemplateId(value) {
  if (value === undefined || value === null || value === '') return { ok: true, value: null };
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) {
    return { ok: false };
  }
  return { ok: true, value: n };
}

const kolomPegawai =
  'id, employee_id, template_id, full_name, employment_status, is_active, created_at';

// POST /api/employees — tambah pegawai baru
router.post('/', async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = [];

    const employeeId = typeof body.employee_id === 'string' ? body.employee_id.trim() : '';
    if (!employeeId) {
      errors.push({ field: 'employee_id', message: 'employee_id wajib diisi' });
    } else if (employeeId.length > 50) {
      errors.push({ field: 'employee_id', message: 'employee_id maksimal 50 karakter' });
    }

    const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
    if (!fullName) {
      errors.push({ field: 'full_name', message: 'full_name wajib diisi' });
    } else if (fullName.length > 100) {
      errors.push({ field: 'full_name', message: 'full_name maksimal 100 karakter' });
    }

    const employmentStatus =
      typeof body.employment_status === 'string' ? body.employment_status.trim() : '';
    if (!['ASN', 'NON_ASN'].includes(employmentStatus)) {
      errors.push({
        field: 'employment_status',
        message: 'employment_status harus bernilai ASN atau NON_ASN',
      });
    }

    const template = parseTemplateId(body.template_id);
    if (!template.ok) {
      errors.push({
        field: 'template_id',
        message: 'template_id harus berupa bilangan bulat positif atau kosong',
      });
    }

    let isActive = 1;
    if (body.is_active !== undefined) {
      const parsed = parseIsActive(body.is_active);
      if (parsed === null) {
        errors.push({ field: 'is_active', message: 'is_active harus bernilai boolean' });
      } else {
        isActive = parsed;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        status: 'ERROR',
        error: { code: 'VALIDATION_ERROR', message: 'Data pegawai tidak valid', details: errors },
      });
    }

    await pool.execute(
      `INSERT INTO employees (employee_id, template_id, full_name, employment_status, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [employeeId, template.value, fullName, employmentStatus, isActive]
    );

    const [rows] = await pool.execute(
      `SELECT ${kolomPegawai} FROM employees WHERE employee_id = ?`,
      [employeeId]
    );

    return res.status(201).json({ status: 'OK', data: rows[0] });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        status: 'ERROR',
        error: {
          code: 'DUPLICATE_EMPLOYEE',
          message: 'employee_id atau template_id sudah digunakan pegawai lain',
        },
      });
    }
    return next(err);
  }
});

// PATCH /api/employees/:employee_id — ubah data/status/template pegawai
router.patch('/:employee_id', async (req, res, next) => {
  try {
    const employeeId = req.params.employee_id;
    const body = req.body || {};
    const setClauses = [];
    const params = [];
    const errors = [];

    if (body.full_name !== undefined) {
      const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
      if (!fullName) {
        errors.push({ field: 'full_name', message: 'full_name tidak boleh kosong' });
      } else if (fullName.length > 100) {
        errors.push({ field: 'full_name', message: 'full_name maksimal 100 karakter' });
      } else {
        setClauses.push('full_name = ?');
        params.push(fullName);
      }
    }

    if (body.employment_status !== undefined) {
      const status =
        typeof body.employment_status === 'string' ? body.employment_status.trim() : '';
      if (!['ASN', 'NON_ASN'].includes(status)) {
        errors.push({
          field: 'employment_status',
          message: 'employment_status harus bernilai ASN atau NON_ASN',
        });
      } else {
        setClauses.push('employment_status = ?');
        params.push(status);
      }
    }

    if (body.template_id !== undefined) {
      const template = parseTemplateId(body.template_id);
      if (!template.ok) {
        errors.push({
          field: 'template_id',
          message: 'template_id harus berupa bilangan bulat positif atau kosong',
        });
      } else {
        setClauses.push('template_id = ?');
        params.push(template.value);
      }
    }

    if (body.is_active !== undefined) {
      const parsed = parseIsActive(body.is_active);
      if (parsed === null) {
        errors.push({ field: 'is_active', message: 'is_active harus bernilai boolean' });
      } else {
        setClauses.push('is_active = ?');
        params.push(parsed);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        status: 'ERROR',
        error: { code: 'VALIDATION_ERROR', message: 'Data pegawai tidak valid', details: errors },
      });
    }

    if (setClauses.length === 0) {
      return res.status(400).json({
        status: 'ERROR',
        error: { code: 'VALIDATION_ERROR', message: 'Tidak ada field yang diubah' },
      });
    }

    const [existing] = await pool.execute(
      'SELECT employee_id FROM employees WHERE employee_id = ?',
      [employeeId]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'ERROR',
        error: { code: 'EMPLOYEE_NOT_FOUND', message: 'Pegawai tidak ditemukan' },
      });
    }

    params.push(employeeId);
    await pool.execute(
      `UPDATE employees SET ${setClauses.join(', ')} WHERE employee_id = ?`,
      params
    );

    const [rows] = await pool.execute(
      `SELECT ${kolomPegawai} FROM employees WHERE employee_id = ?`,
      [employeeId]
    );

    return res.json({ status: 'OK', data: rows[0] });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        status: 'ERROR',
        error: {
          code: 'DUPLICATE_EMPLOYEE',
          message: 'template_id sudah digunakan pegawai lain',
        },
      });
    }
    return next(err);
  }
});

// DELETE /api/employees/:employee_id — hapus permanen pegawai tanpa riwayat
router.delete('/:employee_id', async (req, res, next) => {
  try {
    const employeeId = req.params.employee_id;

    const [existing] = await pool.execute(
      'SELECT employee_id FROM employees WHERE employee_id = ?',
      [employeeId]
    );
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'ERROR',
        error: { code: 'EMPLOYEE_NOT_FOUND', message: 'Pegawai tidak ditemukan' },
      });
    }

    const [presensiRows] = await pool.execute(
      'SELECT COUNT(*) AS total FROM attendance_logs WHERE employee_id = ?',
      [employeeId]
    );
    const [auditRows] = await pool.execute(
      'SELECT COUNT(*) AS total FROM audit_logs WHERE employee_id = ?',
      [employeeId]
    );

    if (presensiRows[0].total > 0 || auditRows[0].total > 0) {
      return res.status(409).json({
        status: 'ERROR',
        error: {
          code: 'EMPLOYEE_HAS_HISTORY',
          message:
            'Pegawai sudah memiliki riwayat presensi/audit. Gunakan fitur Nonaktifkan sebagai gantinya.',
        },
      });
    }

    await pool.execute('DELETE FROM employees WHERE employee_id = ?', [employeeId]);

    return res.json({
      status: 'OK',
      data: { employee_id: employeeId },
    });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
      return res.status(409).json({
        status: 'ERROR',
        error: {
          code: 'EMPLOYEE_HAS_HISTORY',
          message:
            'Pegawai sudah memiliki riwayat presensi/audit. Gunakan fitur Nonaktifkan sebagai gantinya.',
        },
      });
    }
    return next(err);
  }
});

// GET /api/employees
router.get('/', async (req, res, next) => {
  try {
    const { employment_status, is_active, search } = req.query;

    const pagination = parsePagination(req.query);
    if (pagination.error) {
      return res.status(400).json({
        status: 'ERROR',
        error: { code: 'VALIDATION_ERROR', message: pagination.error },
      });
    }

    const where = [];
    const params = [];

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
      where.push('employment_status = ?');
      params.push(employment_status);
    }

    if (is_active !== undefined) {
      const nilai = String(is_active).toLowerCase();
      if (!['true', 'false', '1', '0'].includes(nilai)) {
        return res.status(400).json({
          status: 'ERROR',
          error: {
            code: 'VALIDATION_ERROR',
            message: 'is_active harus bernilai true, false, 1, atau 0',
          },
        });
      }
      where.push('is_active = ?');
      params.push(nilai === 'true' || nilai === '1' ? 1 : 0);
    }

    if (search) {
      const pola = `%${String(search).trim()}%`;
      where.push('(full_name LIKE ? OR employee_id LIKE ?)');
      params.push(pola, pola);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM employees ${whereSql}`,
      params
    );

    const [rows] = await pool.execute(
      `SELECT id, employee_id, template_id, full_name, employment_status, is_active, created_at
       FROM employees
       ${whereSql}
       ORDER BY employee_id ASC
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
