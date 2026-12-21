const TONE = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  fingerprint: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  admin: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  asn: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  nonAsn: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  inactive: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  masuk: 'bg-teal-50 text-teal-700 ring-teal-600/20',
  pulang: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  synced: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

export default function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        TONE[tone] || TONE.neutral
      }`}
    >
      {children}
    </span>
  );
}
