import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Memuat data...' }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-12 text-sm text-slate-500 shadow-sm">
      <Loader2 className="h-5 w-5 animate-spin text-[#B8973A]" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <p className="text-sm font-medium text-red-700">
        {message || 'Terjadi kesalahan saat memuat data'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A1A1A] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#333333]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Coba Lagi
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  message = 'Belum ada data.',
  description = '',
  icon: Icon = Inbox,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#B8973A]/30 bg-white px-4 py-12 text-center">
      <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B8973A]/10 text-[#B8973A]">
        <Icon className="h-7 w-7" strokeWidth={1.75} />
      </span>
      <p className="text-sm font-semibold text-[#1A1A1A]">{message}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>}
    </div>
  );
}
