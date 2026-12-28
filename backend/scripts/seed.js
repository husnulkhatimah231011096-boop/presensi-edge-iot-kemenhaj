const pool = require('../src/db');
const { jalankanMigrasi } = require('../src/utils/migrations');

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

// Pola transaksi presensi tersebar pada 7 hari terakhir (offset 0 = hari ini)
// Format: [hariLalu, jam, menit, employee_id, tipe, metode, alasanOverride?, adminName?, delayMenit?, syncStatus?]
// delayMenit = selisih waktu terima server terhadap waktu perangkat (untuk simulasi catch-up offline)
const polaTransaksi = [
  [0, 7, 45, 'EMP-001', 'MASUK', 'FINGERPRINT', null, null, 27],
  [0, 7, 55, 'EMP-002', 'MASUK', 'FINGERPRINT'],
  [
    0,
    8,
    7,
    'EMP-003',
    'MASUK',
    'ADMIN_OVERRIDE',
    'Sidik jari gagal dikenali 3x (jari basah/terluka)',
    'Husnul Khatimah',
  ],
  [0, 16, 3, 'EMP-001', 'PULANG', 'FINGERPRINT'],
  [
    0,
    16,
    12,
    'EMP-002',
    'PULANG',
    'ADMIN_OVERRIDE',
    'Sidik jari gagal terbaca 3x (kondisi kulit kering/mengelupas)',
    'Admin Kemenhaj',
  ],
  [1, 7, 48, 'EMP-004', 'MASUK', 'FINGERPRINT', null, null, 18],
  [1, 8, 1, 'EMP-005', 'MASUK', 'FINGERPRINT'],
  [1, 16, 5, 'EMP-004', 'PULANG', 'FINGERPRINT'],
  [1, 16, 20, 'EMP-005', 'PULANG', 'FINGERPRINT'],
  [2, 7, 40, 'EMP-006', 'MASUK', 'FINGERPRINT', null, null, 35],
  [2, 16, 4, 'EMP-006', 'PULANG', 'FINGERPRINT'],
  [3, 7, 50, 'EMP-009', 'MASUK', 'FINGERPRINT'],
  [
    3,
    8,
    15,
    'EMP-007',
    'MASUK',
    'ADMIN_OVERRIDE',
    'Sidik jari gagal dikenali 3x (jari basah/terluka)',
    'Admin Perangkat (ESP32)',
  ],
  [3, 16, 8, 'EMP-009', 'PULANG', 'FINGERPRINT'],
  [3, 16, 18, 'EMP-007', 'PULANG', 'FINGERPRINT'],
  [4, 7, 58, 'EMP-010', 'MASUK', 'FINGERPRINT'],
  [
    4,
    16,
    2,
    'EMP-010',
    'PULANG',
    'ADMIN_OVERRIDE',
    'Perangkat terminal restart saat jam pulang (dikonfirmasi admin)',
    'Husnul Khatimah',
  ],
  [5, 7, 46, 'EMP-003', 'MASUK', 'FINGERPRINT'],
  [5, 16, 14, 'EMP-003', 'PULANG', 'FINGERPRINT'],
  [6, 7, 52, 'EMP-001', 'MASUK', 'FINGERPRINT'],
  [6, 16, 6, 'EMP-001', 'PULANG', 'FINGERPRINT'],
  // Simulasi transaksi antrean offline: belum tersinkron (PENDING) dan gagal sinkron (FAILED)
  [0, 16, 25, 'EMP-005', 'PULANG', 'FINGERPRINT', null, null, 0, 'PENDING'],
  [0, 16, 30, 'EMP-009', 'PULANG', 'FINGERPRINT', null, null, 0, 'FAILED'],
];

function formatWaktu(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function buatTransaksiSeed() {
  return polaTransaksi.map(
    (
      [
        hariLalu,
        jam,
        menit,
        employeeId,
        tipe,
        metode,
        alasan,
        namaAdmin,
        delayMenit = 0,
        syncStatus = 'SYNCED',
      ],
      indeks
    ) => {
      const waktu = new Date();
      waktu.setDate(waktu.getDate() - hariLalu);
      waktu.setHours(jam, menit, 0, 0);
      const timestamp = formatWaktu(waktu);

      const diterima = new Date(waktu.getTime() + (delayMenit || 0) * 60000);
      const waktuDiterima = formatWaktu(diterima);

      return {
        event_id: `SEED-EVT-${String(indeks + 1).padStart(2, '0')}`,
        employee_id: employeeId,
        attendance_type: tipe,
        auth_method: metode,
        device_timestamp: timestamp,
        server_received_at: waktuDiterima,
        sync_status: syncStatus,
        reason: alasan || null,
        admin_name: namaAdmin || (metode === 'ADMIN_OVERRIDE' ? 'Admin Perangkat (ESP32)' : null),
      };
    }
  );
}

async function jalankan() {
  await jalankanMigrasi(pool, process.env.DB_NAME);

  const sqlPegawai = `
    INSERT INTO employees (employee_id, template_id, full_name, employment_status, is_active)
    VALUES ?
    ON DUPLICATE KEY UPDATE
      template_id = VALUES(template_id),
      full_name = VALUES(full_name),
      employment_status = VALUES(employment_status),
      is_active = VALUES(is_active)
  `;

  await pool.query(sqlPegawai, [dataPegawai]);

  const transaksiSeed = buatTransaksiSeed();
  const barisPresensi = transaksiSeed.map((t) => [
    t.event_id,
    t.employee_id,
    t.attendance_type,
    t.auth_method,
    t.device_timestamp,
    t.server_received_at,
    t.sync_status,
  ]);

  // Idempoten berdasarkan event_id seed: data lama diperbarui mengikuti tanggal hari ini
  await pool.query(
    `INSERT INTO attendance_logs
      (event_id, employee_id, attendance_type, auth_method, device_timestamp, server_received_at, sync_status)
     VALUES ?
     ON DUPLICATE KEY UPDATE
       employee_id = VALUES(employee_id),
       attendance_type = VALUES(attendance_type),
       auth_method = VALUES(auth_method),
       device_timestamp = VALUES(device_timestamp),
       server_received_at = VALUES(server_received_at),
       sync_status = VALUES(sync_status)`,
    [barisPresensi]
  );

  // Perbarui alasan ADMIN_OVERRIDE lama agar sesuai prosedur darurat resmi
  await pool.query(
    `UPDATE audit_logs
     SET reason = CASE reason
       WHEN 'Sensor sidik jari basah, presensi dicatat manual oleh admin'
         THEN 'Sidik jari gagal dikenali 3x (jari basah/terluka)'
       WHEN 'Pegawai lupa melakukan scan pulang, dikonfirmasi admin'
         THEN 'Sidik jari gagal terbaca 3x (kondisi kulit kering/mengelupas)'
       WHEN 'Template sidik jari belum terdaftar, validasi dilakukan admin'
         THEN 'Sidik jari gagal dikenali 3x (jari basah/terluka)'
       WHEN 'Perangkat terminal restart saat jam pulang, dicatat melalui override admin'
         THEN 'Perangkat terminal restart saat jam pulang (dikonfirmasi admin)'
       ELSE reason
     END
     WHERE reason IN (
       'Sensor sidik jari basah, presensi dicatat manual oleh admin',
       'Pegawai lupa melakukan scan pulang, dikonfirmasi admin',
       'Template sidik jari belum terdaftar, validasi dilakukan admin',
       'Perangkat terminal restart saat jam pulang, dicatat melalui override admin'
     )`
  );

  // Bersihkan log audit seed lama agar tidak duplikat saat seeder dijalankan ulang
  await pool.query("DELETE FROM audit_logs WHERE event_id LIKE 'SEED-EVT-%'");

  const barisAudit = transaksiSeed
    .filter((t) => t.auth_method === 'ADMIN_OVERRIDE')
    .map((t) => [
      t.event_id,
      t.employee_id,
      'ADMIN_OVERRIDE',
      t.reason,
      t.admin_name,
      t.server_received_at,
    ]);

  if (barisAudit.length > 0) {
    await pool.query(
      `INSERT INTO audit_logs (event_id, employee_id, action_type, reason, admin_name, created_at)
       VALUES ?`,
      [barisAudit]
    );
  }

  console.log(
    `Seeder selesai: ${dataPegawai.length} data pegawai, ${transaksiSeed.length} transaksi presensi, ${barisAudit.length} log audit diproses.`
  );
}

jalankan()
  .catch((err) => {
    console.error('Gagal menjalankan seeder:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
