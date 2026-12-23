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

  return kolomDitambahkan;
}

module.exports = { jalankanMigrasi };
