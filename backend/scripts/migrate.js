const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const { jalankanMigrasi } = require('../src/utils/migrations');

// Muat konfigurasi .env dari root repositori, lalu opsional dari backend/.env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function jalankan() {
  const dbName = process.env.DB_NAME;
  if (!dbName) {
    throw new Error('Konfigurasi DB_NAME wajib diisi di file .env');
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: dbName,
  });

  try {
    const kolomDitambahkan = await jalankanMigrasi(connection, dbName);
    console.log(
      kolomDitambahkan
        ? "Migrasi selesai: kolom 'admin_name' ditambahkan pada tabel audit_logs."
        : "Migrasi selesai: kolom 'admin_name' sudah tersedia pada tabel audit_logs."
    );
  } finally {
    await connection.end();
  }
}

jalankan().catch((err) => {
  console.error('Gagal menjalankan migrasi database:', err.message);
  process.exit(1);
});
