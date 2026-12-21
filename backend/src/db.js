const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Muat konfigurasi dari .env di root repositori, lalu opsional dari backend/.env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const wajibAda = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_NAME'];
for (const key of wajibAda) {
  if (process.env[key] === undefined || process.env[key] === '') {
    throw new Error(`Konfigurasi ${key} wajib diisi di file .env`);
  }
}
if (process.env.DB_PASSWORD === undefined) {
  throw new Error('Konfigurasi DB_PASSWORD wajib ada di file .env (boleh kosong)');
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  // Kembalikan DATETIME sebagai string agar nilai device_timestamp tidak bergeser zona waktu
  dateStrings: true,
});

module.exports = pool;
