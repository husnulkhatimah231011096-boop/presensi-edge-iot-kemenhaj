import { useEffect, useState } from 'react';
import { getAttendance, getAuditLogs, getEmployees } from '../api/client';
import Badge from '../components/Badge';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback';
import StatCard from '../components/StatCard';
import { formatDate, formatDateTime, formatNumber, todayISO } from '../utils/format';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState({
    employees: { data: [], total: 0 },
    today: { data: [], total: 0 },
    recent: { data: [] },
    auditTotal: 0,
  });

  useEffect(() => {
    let batal = false;
    const hariIni = todayISO();

    setLoading(true);
    setError('');

    Promise.all([
      getEmployees({ limit: 500 }),
      getAttendance({ start_date: hariIni, end_date: hariIni, limit: 500 }),
      getAttendance({ limit: 5 }),
      getAuditLogs({ limit: 1 }),
    ])
      .then(([employees, today, recent, audit]) => {
        if (batal) return;
        setData({
          employees,
          today,
          recent,
          auditTotal: audit.total || 0,
        });
      })
      .catch((err) => {
        if (!batal) setError(err.message || 'Gagal memuat ringkasan dashboard');
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [reloadKey]);

  const daftarPegawai = data.employees.data || [];
  const logHariIni = data.today.data || [];
  const logTerbaru = data.recent.data || [];

  const totalPegawai = data.employees.total || 0;
  const pegawaiAktif = daftarPegawai.filter((p) => Boolean(p.is_active)).length;
  const jumlahAsn = daftarPegawai.filter((p) => p.employment_status === 'ASN').length;
  const jumlahNonAsn = daftarPegawai.filter((p) => p.employment_status === 'NON_ASN').length;

  const jumlahMasuk = logHariIni.filter((l) => l.attendance_type === 'MASUK').length;
  const jumlahPulang = logHariIni.filter((l) => l.attendance_type === 'PULANG').length;
  const jumlahOverride = logHariIni.filter((l) => l.auth_method === 'ADMIN_OVERRIDE').length;
  const pegawaiHadir = new Set(
    logHariIni.filter((l) => l.attendance_type === 'MASUK').map((l) => l.employee_id)
  ).size;

  const waktuSinkronTerakhir = [...logHariIni, ...logTerbaru].reduce(
    (maks, log) => (log.server_received_at > maks ? log.server_received_at : maks),
    ''
  );

  const persenAsn = daftarPegawai.length ? Math.round((jumlahAsn / daftarPegawai.length) * 100) : 0;
  const persenNonAsn = daftarPegawai.length
    ? Math.round((jumlahNonAsn / daftarPegawai.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeading />
        <LoadingState label="Memuat ringkasan kehadiran..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeading />
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeading />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Pegawai Aktif"
          value={pegawaiAktif}
          description={`Dari ${formatNumber(totalPegawai)} pegawai terdaftar`}
          accent="blue"
        />
        <StatCard
          title="Hadir Hari Ini"
          value={pegawaiHadir}
          description="Pegawai dengan presensi MASUK hari ini"
          accent="emerald"
        />
        <StatCard
          title="Presensi Masuk"
          value={jumlahMasuk}
          description="Transaksi MASUK hari ini"
          accent="teal"
        />
        <StatCard
          title="Presensi Pulang"
          value={jumlahPulang}
          description="Transaksi PULANG hari ini"
          accent="orange"
        />
        <StatCard
          title="Admin Override"
          value={jumlahOverride}
          description="Transaksi override hari ini"
          accent="amber"
        />
        <StatCard
          title="Total Log Audit"
          value={data.auditTotal}
          description="Seluruh catatan audit override"
          accent="violet"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Presensi Terbaru</h2>
              <p className="text-xs text-slate-500">5 transaksi terakhir yang diterima server</p>
            </div>
          </div>

          {logTerbaru.length === 0 ? (
            <div className="p-5">
              <EmptyState message="Belum ada transaksi presensi yang tersinkron." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Pegawai</th>
                    <th className="px-5 py-3 font-semibold">Tipe</th>
                    <th className="px-5 py-3 font-semibold">Metode</th>
                    <th className="px-5 py-3 font-semibold">Waktu Perangkat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logTerbaru.map((log) => (
                    <tr key={log.event_id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">{log.full_name}</p>
                        <p className="text-xs text-slate-500">{log.employee_id}</p>
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone={log.attendance_type === 'MASUK' ? 'masuk' : 'pulang'}>
                          {log.attendance_type}
                        </Badge>
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone={log.auth_method === 'FINGERPRINT' ? 'fingerprint' : 'admin'}>
                          {log.auth_method}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                        {formatDateTime(log.device_timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Ringkasan Sinkronisasi</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Status transaksi</dt>
                <dd>
                  <Badge tone="synced">SYNCED</Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500">Transaksi hari ini</dt>
                <dd className="font-semibold text-slate-900">
                  {formatNumber(data.today.total || 0)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Komunikasi terakhir</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {waktuSinkronTerakhir ? formatDateTime(waktuSinkronTerakhir) : '-'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Komposisi Pegawai</h2>
            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>ASN</span>
                  <span className="font-semibold text-slate-900">
                    {formatNumber(jumlahAsn)} ({persenAsn}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${persenAsn}%` }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Non-ASN</span>
                  <span className="font-semibold text-slate-900">
                    {formatNumber(jumlahNonAsn)} ({persenNonAsn}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-violet-500"
                    style={{ width: `${persenNonAsn}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function PageHeading() {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Ringkasan kehadiran pegawai Kantor Kemenhaj Parepare</p>
      </div>
      <p className="text-xs font-medium text-slate-500">Hari ini, {formatDate(new Date())}</p>
    </div>
  );
}
