import { useEffect, useState } from 'react';
import { getAttendance } from '../api/client';
import Badge from '../components/Badge';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback';
import Pagination from '../components/Pagination';
import { formatDateTime } from '../utils/format';

const FILTER_KOSONG = {
  start_date: '',
  end_date: '',
  employment_status: '',
  auth_method: '',
  attendance_type: '',
  search: '',
};

export default function AttendanceHistory() {
  const [form, setForm] = useState(FILTER_KOSONG);
  const [applied, setApplied] = useState(FILTER_KOSONG);
  const [offset, setOffset] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState({ data: [], total: 0, limit: 10, offset: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const limit = 10;

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError('');

    getAttendance({ ...applied, limit, offset })
      .then((res) => {
        if (!batal) setData(res);
      })
      .catch((err) => {
        if (!batal) setError(err.message || 'Gagal memuat riwayat presensi');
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

  const daftar = data.data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Riwayat Presensi</h1>
        <p className="text-sm text-slate-500">
          Daftar transaksi presensi MASUK dan PULANG yang tersinkron dari terminal ESP32
        </p>
      </div>

      <form
        onSubmit={terapkanFilter}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="start_date">
              Tanggal Mulai
            </label>
            <input
              id="start_date"
              type="date"
              value={form.start_date}
              onChange={(e) => ubahField('start_date', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-semibold text-slate-700"
              htmlFor="employment_status"
            >
              Status Kepegawaian
            </label>
            <select
              id="employment_status"
              value={form.employment_status}
              onChange={(e) => ubahField('employment_status', e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">Semua Status</option>
              <option value="ASN">ASN</option>
              <option value="NON_ASN">Non-ASN</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="auth_method">
              Metode Autentikasi
            </label>
            <select
              id="auth_method"
              value={form.auth_method}
              onChange={(e) => ubahField('auth_method', e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">Semua Metode</option>
              <option value="FINGERPRINT">FINGERPRINT</option>
              <option value="ADMIN_OVERRIDE">ADMIN_OVERRIDE</option>
            </select>
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-semibold text-slate-700"
              htmlFor="attendance_type"
            >
              Tipe Presensi
            </label>
            <select
              id="attendance_type"
              value={form.attendance_type}
              onChange={(e) => ubahField('attendance_type', e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">Semua Tipe</option>
              <option value="MASUK">MASUK</option>
              <option value="PULANG">PULANG</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="search">
              Cari Pegawai
            </label>
            <input
              id="search"
              type="text"
              value={form.search}
              onChange={(e) => ubahField('search', e.target.value)}
              placeholder="Nama atau ID pegawai"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Terapkan Filter
          </button>
          <button
            type="button"
            onClick={resetFilter}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingState label="Memuat riwayat presensi..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : daftar.length === 0 ? (
        <EmptyState message="Tidak ada data presensi yang sesuai dengan filter." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Waktu Perangkat</th>
                  <th className="px-4 py-3 font-semibold">Pegawai</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Tipe</th>
                  <th className="px-4 py-3 font-semibold">Metode</th>
                  <th className="px-4 py-3 font-semibold">Diterima Server</th>
                  <th className="px-4 py-3 font-semibold">Sinkronisasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftar.map((log) => (
                  <tr key={log.event_id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDateTime(log.device_timestamp)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{log.full_name}</p>
                      <p className="text-xs text-slate-500">{log.employee_id}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={log.employment_status === 'ASN' ? 'asn' : 'nonAsn'}>
                        {log.employment_status === 'ASN' ? 'ASN' : 'Non-ASN'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={log.attendance_type === 'MASUK' ? 'masuk' : 'pulang'}>
                        {log.attendance_type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={log.auth_method === 'FINGERPRINT' ? 'fingerprint' : 'admin'}>
                        {log.auth_method}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDateTime(log.server_received_at)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone="synced">{log.sync_status}</Badge>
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
