// Utilitas format tanggal dan angka untuk tampilan berbahasa Indonesia

function parseTanggal(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const teks = String(value).trim().replace(' ', 'T');
  const tanggal = new Date(teks);
  return Number.isNaN(tanggal.getTime()) ? null : tanggal;
}

export function formatDateTime(value) {
  const tanggal = parseTanggal(value);
  if (!tanggal) return value ? String(value) : '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(tanggal);
}

export function formatDate(value) {
  const tanggal = parseTanggal(value);
  if (!tanggal) return value ? String(value) : '-';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(tanggal);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(Number(value || 0));
}

export function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
