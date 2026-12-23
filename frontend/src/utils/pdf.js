import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { todayISO } from './format';

const WARNA = {
  hitam: [26, 26, 26],
  emas: [184, 151, 58],
  emasMuda: [216, 190, 122],
  permukaan: [248, 249, 250],
  garis: [231, 229, 228],
  teks: [52, 52, 52],
  teksRedup: [120, 113, 108],
};

export function namaFilePdf(prefix) {
  return `${prefix}-${todayISO()}.pdf`;
}

export function buatPdfLaporan({
  judul,
  subjudul = 'Kemenhaj Kota Parepare',
  namaFile,
  infoFilter = [],
  kolom = [],
  baris = [],
  orientasi = 'landscape',
}) {
  const doc = new jsPDF({ orientation: orientasi, unit: 'mm', format: 'a4' });
  const lebarHalaman = doc.internal.pageSize.getWidth();
  const tinggiHalaman = doc.internal.pageSize.getHeight();

  // Kop sederhana dengan warna identitas Kemenhaj
  doc.setFillColor(...WARNA.hitam);
  doc.rect(0, 0, lebarHalaman, 30, 'F');
  doc.setFillColor(...WARNA.emas);
  doc.rect(0, 30, lebarHalaman, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(judul, 14, 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...WARNA.emas);
  doc.text(subjudul, 14, 20.5);

  const tanggalCetak = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date());

  doc.setFontSize(8);
  doc.setTextColor(...WARNA.emasMuda);
  doc.text(`Dicetak: ${tanggalCetak} WITA`, lebarHalaman - 14, 14, { align: 'right' });

  // Keterangan filter aktif dan jumlah data
  const teksFilter = `Filter aktif: ${infoFilter.length > 0 ? infoFilter.join(' | ') : 'Semua data'}`;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  const barisFilter = doc.splitTextToSize(teksFilter, lebarHalaman - 28 - 45);
  doc.text(barisFilter, 14, 39);
  doc.setTextColor(...WARNA.hitam);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total data: ${baris.length}`, lebarHalaman - 14, 39, { align: 'right' });

  const startY = 39 + barisFilter.length * 4.2 + 3;

  autoTable(doc, {
    startY,
    head: [kolom],
    body: baris,
    theme: 'grid',
    margin: { left: 12, right: 12, bottom: 16 },
    styles: {
      font: 'helvetica',
      fontSize: 7.5,
      cellPadding: 2.2,
      textColor: WARNA.teks,
      lineColor: WARNA.garis,
      lineWidth: 0.1,
      overflow: 'linebreak',
      valign: 'middle',
    },
    headStyles: {
      fillColor: WARNA.hitam,
      textColor: WARNA.emas,
      fontStyle: 'bold',
      fontSize: 7.5,
      halign: 'left',
      lineColor: WARNA.hitam,
      lineWidth: 0.1,
    },
    alternateRowStyles: {
      fillColor: WARNA.permukaan,
    },
  });

  // Footer nomor halaman ditulis setelah seluruh halaman tabel selesai dibuat
  const totalHalaman = doc.getNumberOfPages();
  for (let halaman = 1; halaman <= totalHalaman; halaman += 1) {
    doc.setPage(halaman);
    doc.setDrawColor(...WARNA.emas);
    doc.setLineWidth(0.3);
    doc.line(12, tinggiHalaman - 11, lebarHalaman - 12, tinggiHalaman - 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...WARNA.teksRedup);
    doc.text(
      'Sistem Presensi Pendukung Berbasis Edge-IoT - Kemenhaj Kota Parepare',
      12,
      tinggiHalaman - 6.5
    );
    doc.text(
      `Halaman ${halaman} dari ${totalHalaman}`,
      lebarHalaman - 12,
      tinggiHalaman - 6.5,
      { align: 'right' }
    );
  }

  doc.save(namaFile);
}
