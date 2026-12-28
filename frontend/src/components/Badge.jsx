const TONE = {
  neutral: 'bg-stone-100 text-stone-700 ring-stone-500/20',
  fingerprint: 'bg-[#B8973A]/12 text-[#7A611E] ring-[#B8973A]/30',
  admin: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  asn: 'bg-[#B8973A]/12 text-[#7A611E] ring-[#B8973A]/30',
  nonAsn: 'bg-[#1A1A1A]/5 text-[#1A1A1A] ring-[#1A1A1A]/15',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  inactive: 'bg-stone-100 text-stone-500 ring-stone-500/20',
  masuk: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  pulang: 'bg-[#1A1A1A]/5 text-[#1A1A1A] ring-[#1A1A1A]/15',
  synced: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  pending: 'bg-amber-50 text-amber-800 ring-amber-600/30',
  failed: 'bg-rose-50 text-rose-700 ring-rose-600/30',
};

export default function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
        TONE[tone] || TONE.neutral
      }`}
    >
      {children}
    </span>
  );
}
