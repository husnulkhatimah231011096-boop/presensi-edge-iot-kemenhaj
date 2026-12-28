// Migrasi skema aman untuk database yang tabelnya sudah terlanjur ada
async function jalankanMigrasi(connection, dbName) {
  const [kolom] = await connection.query(
    `SELECT COLUMN_NAME
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'audit_logs' AND COLUMN_NAME = 'admin_name'`,
    [dbName]
  );

  let kolomDitambahkan = false;

  if (kolom.length === 0) {
    await connection.query(
      "ALTER TABLE audit_logs ADD COLUMN admin_name VARCHAR(100) NULL DEFAULT 'Admin Kemenhaj' AFTER reason"
    );
    kolomDitambahkan = true;
  }

  // Pastikan data audit lama yang belum memiliki nama petugas terisi nilai default
  await connection.query(
    "UPDATE audit_logs SET admin_name = 'Admin Kemenhaj' WHERE admin_name IS NULL OR TRIM(admin_name) = ''"
  );

  // Perluas status sinkronisasi agar mendukung simulasi antrean offline (PENDING/FAILED)
  const [kolomStatus] = await connection.query(
    `SELECT COLUMN_TYPE
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'attendance_logs' AND COLUMN_NAME = 'sync_status'`,
    [dbName]
  );
  const tipeStatus = kolomStatus[0]?.COLUMN_TYPE || '';
  if (!tipeStatus.includes("'PENDING'") || !tipeStatus.includes("'FAILED'")) {
    await connection.query(
      "ALTER TABLE attendance_logs MODIFY COLUMN sync_status ENUM('SYNCED', 'PENDING', 'FAILED') NOT NULL DEFAULT 'SYNCED'"
    );
  }

  return kolomDitambahkan;
}

module.exports = { jalankanMigrasi };
