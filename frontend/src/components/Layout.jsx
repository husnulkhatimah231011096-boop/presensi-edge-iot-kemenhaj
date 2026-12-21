import { NavLink, Outlet } from 'react-router-dom';

const MENU = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/presensi', label: 'Riwayat Presensi' },
  { to: '/pegawai', label: 'Manajemen Pegawai' },
  { to: '/audit', label: 'Log Audit' },
];

function navClass({ isActive }) {
  return [
    'block rounded-lg px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-white/10 text-white shadow-inner ring-1 ring-white/15'
      : 'text-slate-300 hover:bg-white/5 hover:text-white',
  ].join(' ');
}

export default function Layout() {
  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 text-slate-100 md:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500 text-sm font-bold text-white">
            PE
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Presensi Edge-IoT</p>
            <p className="text-xs text-slate-400">Kemenhaj Parepare</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {MENU.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 px-5 py-4 text-xs text-slate-400">
          Sistem Presensi Pendukung Berbasis Edge-IoT
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white md:hidden">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-xs font-bold text-white">
              PE
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Presensi Edge-IoT</p>
              <p className="text-xs text-slate-500">Kemenhaj Parepare</p>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
            {MENU.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [
                    'whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
