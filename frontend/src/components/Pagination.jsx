import { formatNumber } from '../utils/format';

export default function Pagination({ total, limit, offset, onChange }) {
  if (!total) return null;

  const halaman = Math.floor(offset / limit) + 1;
  const totalHalaman = Math.max(1, Math.ceil(total / limit));
  const dari = offset + 1;
  const sampai = Math.min(offset + limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
      <p className="text-xs text-slate-500">
        Menampilkan {formatNumber(dari)}–{formatNumber(sampai)} dari {formatNumber(total)} data
      </p>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-600">
          Halaman {halaman} dari {totalHalaman}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.max(0, offset - limit))}
          disabled={offset <= 0}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sebelumnya
        </button>
        <button
          type="button"
          onClick={() => onChange(offset + limit)}
          disabled={offset + limit >= total}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}
