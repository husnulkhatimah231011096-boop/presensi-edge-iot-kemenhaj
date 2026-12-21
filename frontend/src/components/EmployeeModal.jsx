import { useState } from 'react';
import { createEmployee, updateEmployee } from '../api/client';

export default function EmployeeModal({ employee, onClose, onSaved }) {
  const modeEdit = Boolean(employee);

  const [form, setForm] = useState({
    employee_id: employee?.employee_id || '',
    full_name: employee?.full_name || '',
    employment_status: employee?.employment_status || 'ASN',
    template_id: employee?.template_id ?? '',
    is_active: employee ? Boolean(employee.is_active) : true,
  });
  const [menyimpan, setMenyimpan] = useState(false);
  const [error, setError] = useState('');

  function ubahField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMenyimpan(true);

    const payload = {
      full_name: form.full_name.trim(),
      employment_status: form.employment_status,
      template_id: form.template_id === '' ? null : Number(form.template_id),
      is_active: form.is_active,
    };

    try {
      let hasil;
      if (modeEdit) {
        hasil = await updateEmployee(employee.employee_id, payload);
      } else {
        hasil = await createEmployee({ ...payload, employee_id: form.employee_id.trim() });
      }
      onSaved(hasil.data);
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data pegawai');
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {modeEdit ? 'Ubah Data Pegawai' : 'Tambah Pegawai'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {modeEdit
                ? `ID Pegawai: ${employee.employee_id}`
                : 'Lengkapi data pegawai baru'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!modeEdit && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="employee_id">
                ID Pegawai
              </label>
              <input
                id="employee_id"
                type="text"
                required
                maxLength={50}
                value={form.employee_id}
                onChange={(e) => ubahField('employee_id', e.target.value)}
                placeholder="EMP-011"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="full_name">
              Nama Lengkap
            </label>
            <input
              id="full_name"
              type="text"
              required
              maxLength={100}
              value={form.full_name}
              onChange={(e) => ubahField('full_name', e.target.value)}
              placeholder="Nama lengkap pegawai"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="employment_status">
                Status Kepegawaian
              </label>
              <select
                id="employment_status"
                value={form.employment_status}
                onChange={(e) => ubahField('employment_status', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="ASN">ASN</option>
                <option value="NON_ASN">Non-ASN</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="template_id">
                Template ID (AS608)
              </label>
              <input
                id="template_id"
                type="number"
                min="1"
                step="1"
                value={form.template_id}
                onChange={(e) => ubahField('template_id', e.target.value)}
                placeholder="Opsional"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => ubahField('is_active', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            Pegawai aktif
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={menyimpan}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={menyimpan}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {menyimpan ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
