// Normalisasi tanggal/waktu menjadi format MySQL DATETIME: YYYY-MM-DD HH:MM:SS
function normalizeDateTime(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const input = value.trim();
  if (!input) {
    return null;
  }

  const polaSederhana = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/;
  const cocok = input.match(polaSederhana);

  if (cocok) {
    const [, tahun, bulan, tanggal, jam, menit, detik = '00'] = cocok;
    const valid = cekKomponenTanggal(
      Number(tahun),
      Number(bulan),
      Number(tanggal),
      Number(jam),
      Number(menit),
      Number(detik)
    );
    if (!valid) {
      return null;
    }
    return `${tahun}-${bulan}-${tanggal} ${jam}:${menit}:${detik}`;
  }

  // Dukung format ISO 8601 lain (misalnya dengan zona waktu)
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())} ` +
    `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(parsed.getSeconds())}`
  );
}

function cekKomponenTanggal(tahun, bulan, tanggal, jam, menit, detik) {
  if (bulan < 1 || bulan > 12) return false;
  if (jam < 0 || jam > 23) return false;
  if (menit < 0 || menit > 59) return false;
  if (detik < 0 || detik > 59) return false;

  const d = new Date(Date.UTC(tahun, bulan - 1, tanggal, jam, menit, detik));
  return (
    d.getUTCFullYear() === tahun &&
    d.getUTCMonth() === bulan - 1 &&
    d.getUTCDate() === tanggal &&
    d.getUTCHours() === jam &&
    d.getUTCMinutes() === menit &&
    d.getUTCSeconds() === detik
  );
}

// Validasi filter tanggal format YYYY-MM-DD
function isDateOnly(value) {
  if (typeof value !== 'string') return false;
  const cocok = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!cocok) return false;
  const [, tahun, bulan, tanggal] = cocok;
  const d = new Date(Date.UTC(Number(tahun), Number(bulan) - 1, Number(tanggal)));
  return (
    d.getUTCFullYear() === Number(tahun) &&
    d.getUTCMonth() === Number(bulan) - 1 &&
    d.getUTCDate() === Number(tanggal)
  );
}

module.exports = { normalizeDateTime, isDateOnly };
