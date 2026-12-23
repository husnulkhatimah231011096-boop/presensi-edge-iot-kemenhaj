import { useEffect, useState } from 'react';
import { Filter, Pencil, Power, PowerOff, RotateCcw, UserPlus, Users } from 'lucide-react';
import { getEmployees, updateEmployee } from '../api/client';
import Badge from '../components/Badge';
import EmployeeModal from '../components/EmployeeModal';
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback';
import Pagination from '../components/Pagination';
import { formatDate } from '../utils/format';

const FILTER_KOSONG = {
  employment_status: '',
  is_active: '',
  search: '',
};

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1A1A1A] outline-none transition focus:border-[#B8973A] focus:ring-2 focus:ring-[#B8973A]/20';

export default function Employees() {
  const [form, setForm] = useState(FILTER_KOSONG);
  const [applied, setApplied] = useState(FILTER_KOSONG);
  const [offset, setOffset] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState({ data: [], total: 0, limit: 10, offset: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [memprosesId, setMemprosesId] = useState('');
  const [modal, setModal] = useState({ open: false, employee: null });

  const limit = 10;

  useEffect(() => {
    let batal = false;
    setLoading(true);
    setError('');

    getEmployees({ ...applied, limit, offset })
      .then((res) => {
        if (!batal) setData(res);
      })
      .catch((err) => {
        if (!batal) setError(err.message || 'Gagal memuat data pegawai');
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

  async function toggleAktif(pegawai) {
    setActionError('');
    setMemprosesId(pegawai.employee_id);
    try {
      await updateEmployee(pegawai.employee_id, { is_active: !Boolean(pegawai.is_active) });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setActionError(err.message || 'Gagal mengubah status pegawai');
    } finally {
      setMemprosesId('');
    }
  }

  function handleSaved(pegawaiBaru) {
    const modeTambah = !modal.employee;
    setModal({ open: false, employee: null });
    if (modeTambah) setOffset(0);
    setReloadKey((k) => k + 1);
    void pegawaiBaru;
  }

  const daftar = data.data || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B8973A]">
            Data Kepegawaian
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#1A1A1A]">
            Manajemen Pegawai
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola data pegawai ASN dan Non-ASN serta pemetaan template sidik jari AS608
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ open: true, employee: null })}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#B8973A] to-[#D4B45F] px-4 py-2.5 text-sm font-bold text-[#1A1A1A] shadow-sm shadow-[#B8973A]/25 transition hover:brightness-105"
        >
          <UserPlus className="h-4 w-4" />
          Tambah Pegawai
        </button>
      </div>

      <form
        onSubmit={terapkanFilter}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="search">
              Cari Pegawai
            </label>
            <input
              id="search"
              type="text"
              value={form.search}
              onChange={(e) => ubahField('search', e.target.value)}
              placeholder="Nama atau ID pegawai"
              className={INPUT_CLASS}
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
              className={INPUT_CLASS}
            >
              <option value="">Semua Status</option>
              <option value="ASN">ASN</option>
              <option value="NON_ASN">Non-ASN</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="is_active">
              Status Aktif
            </label>
            <select
              id="is_active"
              value={form.is_active}
              onChange={(e) => ubahField('is_active', e.target.value)}
              className={INPUT_CLASS}
            >
              <option value="">Semua</option>
              <option value="true">Aktif</option>
              <option value="false">Nonaktif</option>
            </select>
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

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <LoadingState label="Memuat data pegawai..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : daftar.length === 0 ? (
        <EmptyState
          icon={Users}
          message="Tidak ada data pegawai yang sesuai dengan filter."
          description="Ubah filter atau tambahkan pegawai baru untuk mulai mengelola data."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#F8F9FA] text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">ID Pegawai</th>
                  <th className="whitespace-nowrap px-4 py-3 font-bold">Nama Lengkap</th>
                  <th className="px-4 py-3 font-bold">Status Kepegawaian</th>
                  <th className="px-4 py-3 font-bold">Template ID</th>
                  <th className="px-4 py-3 font-bold">Status Aktif</th>
                  <th className="px-4 py-3 font-bold">Terdaftar</th>
                  <th className="px-4 py-3 font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftar.map((pegawai) => {
                  const aktif = Boolean(pegawai.is_active);
                  return (
                    <tr key={pegawai.employee_id} className="transition hover:bg-[#B8973A]/5">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#1A1A1A]">
                        {pegawai.employee_id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-[#1A1A1A]">
                        {pegawai.full_name}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={pegawai.employment_status === 'ASN' ? 'asn' : 'nonAsn'}>
                          {pegawai.employment_status === 'ASN' ? 'ASN' : 'Non-ASN'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{pegawai.template_id ?? '-'}</td>
                      <td className="px-4 py-3">
                        <Badge tone={aktif ? 'active' : 'inactive'}>
                          {aktif ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatDate(pegawai.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setModal({ open: true, employee: pegawai })}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#B8973A]/40 hover:bg-[#B8973A]/5"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleAktif(pegawai)}
                            disabled={memprosesId === pegawai.employee_id}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                              aktif
                                ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {aktif ? (
                              <PowerOff className="h-3.5 w-3.5" />
                            ) : (
                              <Power className="h-3.5 w-3.5" />
                            )}
                            {memprosesId === pegawai.employee_id
                              ? 'Memproses...'
                              : aktif
                                ? 'Nonaktifkan'
                                : 'Aktifkan'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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

      {modal.open && (
        <EmployeeModal
          key={modal.employee?.employee_id || 'baru'}
          employee={modal.employee}
          onClose={() => setModal({ open: false, employee: null })}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
