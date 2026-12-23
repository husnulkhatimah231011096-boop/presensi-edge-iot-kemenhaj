const express = require('express');
const cors = require('cors');

const attendanceRoutes = require('./routes/attendance');
const employeesRoutes = require('./routes/employees');
const auditLogsRoutes = require('./routes/auditLogs');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

app.use('/api/attendance', attendanceRoutes);
app.use('/api/employees', employeesRoutes);
app.use('/api/audit-logs', auditLogsRoutes);
// Alias agar endpoint GET /api/audit juga tersedia
app.use('/api/audit', auditLogsRoutes);

// Penanganan rute tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    status: 'ERROR',
    error: { code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan' },
  });
});

// Penanganan error global
app.use((err, req, res, next) => {
  // Error dari express.json() saat JSON tidak valid
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'ERROR',
      error: { code: 'INVALID_JSON', message: 'Format JSON tidak valid' },
    });
  }

  console.error(err);
  return res.status(500).json({
    status: 'ERROR',
    error: { code: 'INTERNAL_ERROR', message: 'Terjadi kesalahan pada server' },
  });
});

module.exports = app;
