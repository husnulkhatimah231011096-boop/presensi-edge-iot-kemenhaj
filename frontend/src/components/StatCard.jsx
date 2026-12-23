import { formatNumber } from '../utils/format';

const ACCENT = {
  gold: {
    bar: 'bg-gradient-to-r from-[#B8973A] to-[#D8BE7A]',
    icon: 'bg-[#B8973A]/12 text-[#8A6F22] ring-1 ring-[#B8973A]/25',
  },
  dark: {
    bar: 'bg-gradient-to-r from-[#1A1A1A] to-[#4A4A4A]',
    icon: 'bg-[#1A1A1A] text-[#D8BE7A]',
  },
  green: {
    bar: 'bg-gradient-to-r from-emerald-500 to-emerald-300',
    icon: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15',
  },
  teal: {
    bar: 'bg-gradient-to-r from-teal-500 to-teal-300',
    icon: 'bg-teal-50 text-teal-700 ring-1 ring-teal-600/15',
  },
  amber: {
    bar: 'bg-gradient-to-r from-amber-500 to-amber-300',
    icon: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/15',
  },
  stone: {
    bar: 'bg-gradient-to-r from-stone-500 to-stone-300',
    icon: 'bg-stone-100 text-stone-700 ring-1 ring-stone-500/15',
  },
  red: {
    bar: 'bg-gradient-to-r from-red-500 to-red-300',
    icon: 'bg-red-50 text-red-700 ring-1 ring-red-600/15',
  },
};

export default function StatCard({ title, value, description, icon: Icon, accent = 'gold' }) {
  const style = ACCENT[accent] || ACCENT.gold;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#B8973A]/30 hover:shadow-md">
      <span className={`absolute inset-x-0 top-0 h-1 ${style.bar}`} />
      <span className="pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-[#B8973A]/5 transition group-hover:bg-[#B8973A]/10" />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#1A1A1A]">
            {formatNumber(value)}
          </p>
        </div>
        {Icon && (
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
          </span>
        )}
      </div>

      {description && <p className="relative mt-2 text-xs text-slate-500">{description}</p>}
    </div>
  );
}
