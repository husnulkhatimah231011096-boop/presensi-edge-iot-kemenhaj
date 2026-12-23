import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  Loader2,
  RotateCcw,
  ScrollText,
  X,
} from 'lucide-react';
import { getAuditLogs } from '../api/client';
import Badge from '../components/Badge';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback';
import Pagination from '../components/Pagination';
import { formatDate, formatDateTime } from '../utils/format';
import { ambilSemuaData, buatKontenCsv, namaFileCsv, unduhCsv } from '../utils/csv';
import { buatPdfLaporan, namaFilePdf } from '../utils/pdf';

const FILTER_KOSONG = {
  start_date: '',
  end_date: '',
  action_type: '',
  search: '',
};

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1A1A1A] outline-none transition focus:border-[#B8973A] focus:ring-2 focus:ring-[#B8973A]/20';

export default function AuditLogs() {
  const [form, setForm] = useState(FILTER_KOSONG);
  const [applied, setApplied] = useState(FILTER_KOSONG);
  const [offset, setOffset] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState({ data: [], total: 0, limit: 10, offset: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mengekspor, setMengekspor] = useState(false);
  const [mengeksporPdf, setMengeksporPdf] = useState(false);
  const [notifikasi, setNotifikasi] = useState(null);

  const limit = 10;

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError('');

    getAuditLogs({ ...applied, limit, offset })
      .then((res) => {
        if (!batal) setData(res);
      })
      .catch((err) => {
        if (!batal) setError(err.message || 'Gagal memuat log audit');
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [applied, offset, reloadKey]);

  function ubahField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function terapkanFilter(event) {
    event.preventDefault();
    setOffset(0);
    setApplied({ ...form });
    setReloadKey((k) => k + 1);
  }

  function resetFilter() {
    setForm(FILTER_KOSONG);
    setApplied(FILTER_KOSONG);
    setOffset(0);
    setReloadKey((k) => k + 1);
  }

  useEffect(() => {
    if (!notifikasi) return undefined;
    const timer = setTimeout(() => setNotifikasi(null), 6000);
    return () => clearTimeout(timer);
  }, [notifikasi]);

  async function handleEkspor() {
    if (mengekspor || mengeksporPdf) return;
    setMengekspor(true);
    setNotifikasi(null);

    try {
      const semuaData = await ambilSemuaData(getAuditLogs, applied);
      if (semuaData.length === 0) {
        setNotifikasi({ tipe: 'error', pesan: 'Tidak ada data log audit untuk diekspor.' });
        return;
      }

      const kolom = [
        'Waktu Audit',
        'Event ID',
        'ID Pegawai',
        'Nama Pegawai',
        'Admin/Petugas',
        'Aksi',
        'Tipe Presensi',
        'Waktu Perangkat',
        'Alasan',
      ];
      const baris = semuaData.map((log) => [
        log.created_at || '',
        log.event_id || '',
        log.employee_id || '',
        log.full_name || '',
        log.admin_name || '',
        log.action_type || '',
        log.attendance_type || '',
        log.device_timestamp || '',
        log.reason || '',
      ]);

      unduhCsv(namaFileCsv('log-audit-kemenhaj'), buatKontenCsv(kolom, baris));
      setNotifikasi({
        tipe: 'sukses',
        pesan: `Berhasil mengekspor ${semuaData.length} data log audit ke CSV.`,
      });
    } catch (err) {
      setNotifikasi({
        tipe: 'error',
        pesan: err.message || 'Gagal mengekspor data log audit',
      });
    } finally {
      setMengekspor(false);
    }
  }

  function keteranganFilter(filter) {
    const info = [];
    if (filter.start_date || filter.end_date) {
      const mulai = filter.start_date ? formatDate(filter.start_date) : 'awal';
      const akhir = filter.end_date ? formatDate(filter.end_date) : 'terakhir';
      info.push(`Periode: ${mulai} s.d. ${akhir}`);
    }
    if (filter.action_type) info.push(`Aksi: ${filter.action_type}`);
    if (filter.search) info.push(`Pencarian: "${filter.search}"`);
    return info;
  }

  async function handleEksporPdf() {
    if (mengeksporPdf || mengekspor) return;
    setMengeksporPdf(true);
    setNotifikasi(null);

    try {
      const semuaData = await ambilSemuaData(getAuditLogs, applied);
      if (semuaData.length === 0) {
        setNotifikasi({ tipe: 'error', pesan: 'Tidak ada data log audit untuk diekspor.' });
        return;
      }

      const kolom = [
        'Waktu Audit',
        'Event ID',
        'ID Pegawai',
        'Nama Pegawai',
        'Admin/Petugas',
        'Aksi',
        'Tipe Presensi',
        'Waktu Perangkat',
        'Alasan',
      ];
      const baris = semuaData.map((log) => [
        formatDateTime(log.created_at),
        log.event_id || '-',
        log.employee_id || '-',
        log.full_name || '-',
        log.admin_name || 'Admin Kemenhaj',
        log.action_type || '-',
        log.attendance_type || '-',
        log.device_timestamp ? formatDateTime(log.device_timestamp) : '-',
        log.reason || '-',
      ]);

      buatPdfLaporan({
        judul: 'LAPORAN LOG AUDIT SISTEM PRESENSI',
        subjudul: 'Kemenhaj Kota Parepare',
        namaFile: namaFilePdf('log-audit-kemenhaj'),
        infoFilter: keteranganFilter(applied),
        kolom,
        baris,
        orientasi: 'landscape',
      });
      setNotifikasi({
        tipe: 'sukses',
        pesan: `Berhasil mengekspor ${semuaData.length} data log audit ke PDF.`,
      });
    } catch (err) {
      setNotifikasi({
        tipe: 'error',
        pesan: err.message || 'Gagal mengekspor data log audit ke PDF',
      });
    } finally {
      setMengeksporPdf(false);
    }
  }

  const daftar = data.data || [];
  const tidakAdaDataEkspor = loading || (data.total || 0) === 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B8973A]">
            Jejak Audit
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1A1A1A]">Log Audit</h1>
          <p className="mt-1 text-sm text-slate-500">
            Riwayat penggunaan ADMIN_OVERRIDE beserta admin/petugas, alasan, dan waktu pencatatan
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={handleEkspor}
            disabled={tidakAdaDataEkspor || mengekspor || mengeksporPdf}
            title={tidakAdaDataEkspor ? 'Tidak ada data untuk diekspor' : 'Ekspor CSV sesuai filter aktif'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#B8973A] to-[#D4B45F] px-4 py-2.5 text-sm font-bold text-[#1A1A1A] shadow-sm shadow-[#B8973A]/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {mengekspor ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {mengekspor ? 'Mengekspor...' : 'Ekspor CSV'}
          </button>
          <button
            type="button"
            onClick={handleEksporPdf}
            disabled={tidakAdaDataEkspor || mengeksporPdf || mengekspor}
            title={tidakAdaDataEkspor ? 'Tidak ada data untuk diekspor' : 'Ekspor PDF sesuai filter aktif'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1A1A1A] px-4 py-2.5 text-sm font-bold text-white ring-1 ring-[#B8973A]/35 transition hover:bg-[#2E2E2E] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {mengeksporPdf ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#D8BE7A]" />
            ) : (
              <FileText className="h-4 w-4 text-[#D8BE7A]" />
            )}
            {mengeksporPdf ? 'Menyiapkan PDF...' : 'Ekspor PDF'}
          </button>
        </div>
      </div>

      {notifikasi && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${
            notifikasi.tipe === 'sukses'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <div className="flex items-start gap-2">
            {notifikasi.tipe === 'sukses' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            )}
            <p className="font-medium">{notifikasi.pesan}</p>
          </div>
          <button
            type="button"
            onClick={() => setNotifikasi(null)}
            aria-label="Tutup notifikasi"
            className="rounded-md p-0.5 transition hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <form
        onSubmit={terapkanFilter}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="start_date">
              Tanggal Mulai
            </label>
            <input
              id="start_date"
              type="date"
              value={form.start_date}
              onChange={(e) => ubahField('start_date', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="end_date">
              Tanggal Akhir
            </label>
            <input
              id="end_date"
              type="date"
              value={form.end_date}
              onChange={(e) => ubahField('end_date', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="action_type">
              Tipe Aksi
            </label>
            <select
              id="action_type"
              value={form.action_type}
              onChange={(e) => ubahField('action_type', e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">Semua Aksi</option>
              <option value="ADMIN_OVERRIDE">ADMIN_OVERRIDE</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="search">
              Cari
            </label>
            <input
              id="search"
              type="text"
              value={form.search}
              onChange={(e) => ubahField('search', e.target.value)}
              placeholder="Alasan, pegawai, petugas, atau ID"
              className={INPUT_CLASS}
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1A1A1A] px-4 py-2 text-sm font-semibold text-white ring-1 ring-[#B8973A]/30 transition hover:bg-[#2E2E2E]"
          >
            <Filter className="h-4 w-4 text-[#D8BE7A]" />
            Terapkan Filter
          </button>
          <button
            type="button"
            onClick={resetFilter}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#B8973A]/40 hover:bg-[#B8973A]/5"
          >
            <RotateCcw className="h-4 w-4 text-[#B8973A]" />
            Reset
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingState label="Memuat log audit..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : daftar.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          message="Tidak ada log audit yang sesuai dengan filter."
          description="Ubah atau reset filter untuk melihat catatan ADMIN_OVERRIDE lainnya."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#F8F9FA] text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Waktu Audit</th>
                  <th className="px-4 py-3 font-bold">Event ID</th>
                  <th className="px-4 py-3 font-bold">Pegawai</th>
                  <th className="px-4 py-3 font-bold">Admin / Petugas</th>
                  <th className="px-4 py-3 font-bold">Aksi</th>
                  <th className="px-4 py-3 font-bold">Tipe Presensi</th>
                  <th className="px-4 py-3 font-bold">Waktu Perangkat</th>
                  <th className="px-4 py-3 font-bold">Alasan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftar.map((log) => (
                  <tr key={log.id} className="transition hover:bg-[#B8973A]/5">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                      {log.event_id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1A1A1A]">{log.full_name}</p>
                      <p className="text-xs text-slate-500">{log.employee_id}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="font-medium text-[#1A1A1A]">
                        {log.admin_name || 'Admin Kemenhaj'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="admin">{log.action_type}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {log.attendance_type ? (
                        <Badge tone={log.attendance_type === 'MASUK' ? 'masuk' : 'pulang'}>
                          {log.attendance_type}
                        </Badge>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {log.device_timestamp ? formatDateTime(log.device_timestamp) : '-'}
                    </td>
                    <td className="max-w-xs px-4 py-3 text-slate-700">
                      <span className="whitespace-pre-wrap">{log.reason}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            total={data.total || 0}
            limit={data.limit || limit}
            offset={data.offset ?? offset}
            onChange={setOffset}
          />
        </div>
      )}
    </div>
  );
}
