import { todayISO } from './format';

function escapeNilaiCsv(nilai) {
  if (nilai === null || nilai === undefined) return '';
  const teks = String(nilai);
  if (/[",\r\n]/.test(teks)) {
    return `"${teks.replace(/"/g, '""')}"`;
  }
  return teks;
}

// Menghasilkan CSV dengan BOM UTF-8 dan akhir baris CRLF agar rapi di Microsoft Excel
export function buatKontenCsv(kolom, baris) {
  const semuaBaris = [kolom, ...baris];
  const isi = semuaBaris.map((row) => row.map(escapeNilaiCsv).join(',')).join('\r\n');
  return `\uFEFF${isi}\r\n`;
}

export function unduhCsv(namaFile, kontenCsv) {
  const blob = new Blob([kontenCsv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = namaFile;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function namaFileCsv(prefix) {
  return `${prefix}-${todayISO()}.csv`;
}

// Mengambil seluruh halaman data sesuai filter agar ekspor tidak terbatas pada halaman aktif
export async function ambilSemuaData(fetcher, params = {}) {
  const limit = 500;
  let offset = 0;
  let total = 0;
  const hasil = [];

  while (true) {
    const res = await fetcher({ ...params, limit, offset });
    const batch = Array.isArray(res?.data) ? res.data : [];
    total = Number(res?.total || 0);
    hasil.push(...batch);
    offset += batch.length;

    if (batch.length === 0 || offset >= total) break;
  }

  return hasil;
}
