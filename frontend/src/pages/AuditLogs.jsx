import { useEffect, useState } from 'react';
import { getAuditLogs } from '../api/client';
import Badge from '../components/Badge';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback';
import Pagination from '../components/Pagination';
import { formatDateTime } from '../utils/format';

const FILTER_KOSONG = {
  start_date: '',
  end_date: '',
  action_type: '',
  search: '',
};

export default function AuditLogs() {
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

  const daftar = data.data || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Log Audit</h1>
        <p className="text-sm text-slate-500">
          Riwayat penggunaan ADMIN_OVERRIDE beserta alasan dan waktu pencatatan
        </p>
      </div>

      <form
        onSubmit={terapkanFilter}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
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
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="action_type">
              Tipe Aksi
            </label>
            <select
              id="action_type"
              value={form.action_type}
              onChange={(e) => ubahField('action_type', e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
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
              placeholder="Alasan, nama, atau ID pegawai"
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
        <LoadingState label="Memuat log audit..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : daftar.length === 0 ? (
        <EmptyState message="Tidak ada log audit yang sesuai dengan filter." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Waktu Audit</th>
                  <th className="px-4 py-3 font-semibold">Event ID</th>
                  <th className="px-4 py-3 font-semibold">Pegawai</th>
                  <th className="px-4 py-3 font-semibold">Aksi</th>
                  <th className="px-4 py-3 font-semibold">Tipe Presensi</th>
                  <th className="px-4 py-3 font-semibold">Waktu Perangkat</th>
                  <th className="px-4 py-3 font-semibold">Alasan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftar.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                      {log.event_id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{log.full_name}</p>
                      <p className="text-xs text-slate-500">{log.employee_id}</p>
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
