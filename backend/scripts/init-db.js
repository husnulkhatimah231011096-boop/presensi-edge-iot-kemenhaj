const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const { jalankanMigrasi } = require('../src/utils/migrations');

// Muat konfigurasi .env dari root repositori, lalu opsional dari backend/.env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function buatKoneksi(database) {
  return mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database,
    multipleStatements: true,
  });
}

async function jalankan() {
  const dbName = process.env.DB_NAME;
  if (!dbName) {
    throw new Error('Konfigurasi DB_NAME wajib diisi di file .env');
  }
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
    throw new Error('DB_NAME hanya boleh berisi huruf, angka, dan garis bawah');
  }

  const schemaPath = path.resolve(__dirname, '../schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  let connection;
  try {
    // Coba langsung ke database (kompatibel dengan user non-root yang haknya terbatas pada DB_NAME)
    connection = await buatKoneksi(dbName);
  } catch (err) {
    if (err.code !== 'ER_BAD_DB_ERROR') {
      throw err;
    }

    // Database belum ada: buat lebih dulu (misalnya saat memakai MySQL lokal)
    const adminConnection = await buatKoneksi(undefined);
    try {
      await adminConnection.query(
        `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
    } finally {
      await adminConnection.end();
    }
    connection = await buatKoneksi(dbName);
  }

  try {
    await connection.query(schemaSql);
    console.log(`Skema database '${dbName}' berhasil dibuat.`);

    const kolomDitambahkan = await jalankanMigrasi(connection, dbName);
    console.log(
      kolomDitambahkan
        ? "Migrasi selesai: kolom 'admin_name' ditambahkan pada tabel audit_logs."
        : "Migrasi selesai: skema audit_logs sudah mutakhir."
    );
  } finally {
    await connection.end();
  }
}

jalankan().catch((err) => {
  console.error('Gagal membuat skema database:', err.message);
  process.exit(1);
});
