import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '../utils/format';

export default function Pagination({ total, limit, offset, onChange }) {
  if (!total) return null;

  const halaman = Math.floor(offset / limit) + 1;
  const totalHalaman = Math.max(1, Math.ceil(total / limit));
  const dari = offset + 1;
  const sampai = Math.min(offset + limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-[#F8F9FA]/60 px-4 py-3 sm:flex-row">
      <p className="text-xs text-slate-500">
        Menampilkan {formatNumber(dari)}–{formatNumber(sampai)} dari {formatNumber(total)} data
      </p>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-600">
          Halaman {halaman} dari {totalHalaman}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.max(0, offset - limit))}
          disabled={offset <= 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#B8973A]/40 hover:bg-[#B8973A]/5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Sebelumnya
        </button>
        <button
          type="button"
          onClick={() => onChange(offset + limit)}
          disabled={offset + limit >= total}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#B8973A]/40 hover:bg-[#B8973A]/5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Berikutnya
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
