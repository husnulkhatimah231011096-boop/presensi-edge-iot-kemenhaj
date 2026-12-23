const { normalizeDateTime } = require('./validators');

// Validasi payload sinkronisasi presensi dari ESP32
function validateAttendancePayload(body) {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      errors: [{ field: 'body', message: 'Payload harus berupa objek JSON' }],
      value: null,
    };
  }

  const eventId = typeof body.event_id === 'string' ? body.event_id.trim() : '';
  if (!eventId) {
    errors.push({ field: 'event_id', message: 'event_id wajib diisi' });
  } else if (eventId.length > 64) {
    errors.push({ field: 'event_id', message: 'event_id maksimal 64 karakter' });
  }

  const employeeId = typeof body.employee_id === 'string' ? body.employee_id.trim() : '';
  if (!employeeId) {
    errors.push({ field: 'employee_id', message: 'employee_id wajib diisi' });
  } else if (employeeId.length > 50) {
    errors.push({ field: 'employee_id', message: 'employee_id maksimal 50 karakter' });
  }

  const attendanceType = typeof body.attendance_type === 'string' ? body.attendance_type.trim() : '';
  if (!['MASUK', 'PULANG'].includes(attendanceType)) {
    errors.push({
      field: 'attendance_type',
      message: 'attendance_type harus bernilai MASUK atau PULANG',
    });
  }

  let authMethod = 'FINGERPRINT';
  if (body.auth_method !== undefined && body.auth_method !== null && body.auth_method !== '') {
    authMethod = typeof body.auth_method === 'string' ? body.auth_method.trim() : '';
    if (!['FINGERPRINT', 'ADMIN_OVERRIDE'].includes(authMethod)) {
      errors.push({
        field: 'auth_method',
        message: 'auth_method harus bernilai FINGERPRINT atau ADMIN_OVERRIDE',
      });
    }
  }

  const deviceTimestamp = normalizeDateTime(body.device_timestamp);
  if (!deviceTimestamp) {
    errors.push({
      field: 'device_timestamp',
      message: 'device_timestamp wajib berupa tanggal dan waktu yang valid',
    });
  }

  let reason = null;
  let adminName = null;
  if (authMethod === 'ADMIN_OVERRIDE') {
    reason = typeof body.reason === 'string' ? body.reason.trim() : '';
    if (!reason) {
      errors.push({
        field: 'reason',
        message: 'reason wajib diisi untuk auth_method ADMIN_OVERRIDE',
      });
    }

    if (body.admin_name !== undefined && body.admin_name !== null) {
      if (typeof body.admin_name !== 'string') {
        errors.push({ field: 'admin_name', message: 'admin_name harus berupa teks' });
      } else {
        const namaAdmin = body.admin_name.trim();
        if (namaAdmin.length > 100) {
          errors.push({ field: 'admin_name', message: 'admin_name maksimal 100 karakter' });
        } else if (namaAdmin) {
          adminName = namaAdmin;
        }
      }
    }

    // Default untuk transaksi override yang dikirim perangkat ESP32 tanpa nama petugas
    if (!adminName && !errors.some((e) => e.field === 'admin_name')) {
      adminName = 'Admin Perangkat (ESP32)';
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, value: null };
  }

  return {
    valid: true,
    errors: [],
    value: {
      event_id: eventId,
      employee_id: employeeId,
      attendance_type: attendanceType,
      auth_method: authMethod,
      device_timestamp: deviceTimestamp,
      reason,
      admin_name: adminName,
    },
  };
}

module.exports = { validateAttendancePayload };
