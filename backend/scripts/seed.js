const pool = require('../src/db');

// Data dummy pegawai ASN dan Non-ASN
const dataPegawai = [
  ['EMP-001', 1, 'Ahmad Fauzan', 'ASN', true],
  ['EMP-002', 2, 'Siti Nurhaliza', 'ASN', true],
  ['EMP-003', 3, 'Budi Santoso', 'NON_ASN', true],
  ['EMP-004', 4, 'Dewi Lestari', 'ASN', true],
  ['EMP-005', 5, 'Rahmat Hidayat', 'NON_ASN', true],
  ['EMP-006', 6, 'Nur Aisyah', 'ASN', true],
  ['EMP-007', 7, 'Andi Saputra', 'NON_ASN', false],
  ['EMP-008', 8, 'Maya Sari', 'ASN', false],
  ['EMP-009', 9, 'Hendra Wijaya', 'NON_ASN', true],
  ['EMP-010', 10, 'Rina Kartika', 'ASN', true],
];

async function jalankan() {
  const sql = `
    INSERT INTO employees (employee_id, template_id, full_name, employment_status, is_active)
    VALUES ?
    ON DUPLICATE KEY UPDATE
      template_id = VALUES(template_id),
      full_name = VALUES(full_name),
      employment_status = VALUES(employment_status),
      is_active = VALUES(is_active)
  `;

  await pool.query(sql, [dataPegawai]);
  console.log(`Seeder selesai: ${dataPegawai.length} data pegawai diproses.`);
}

jalankan()
  .catch((err) => {
    console.error('Gagal menjalankan seeder:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
