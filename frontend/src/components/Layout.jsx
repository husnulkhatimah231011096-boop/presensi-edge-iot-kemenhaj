import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  Clock3,
  History,
  LayoutDashboard,
  Menu,
  ScrollText,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { getHealth } from '../api/client';

const MENU = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/presensi', label: 'Riwayat Presensi', icon: History },
  { to: '/pegawai', label: 'Manajemen Pegawai', icon: Users },
  { to: '/audit', label: 'Log Audit', icon: ScrollText },
];

const PAGE_INFO = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Ringkasan kehadiran pegawai',
    icon: LayoutDashboard,
  },
  '/presensi': {
    title: 'Riwayat Presensi',
    subtitle: 'Transaksi presensi tersinkron',
    icon: History,
  },
  '/pegawai': {
    title: 'Manajemen Pegawai',
    subtitle: 'Data pegawai ASN dan Non-ASN',
    icon: Users,
  },
  '/audit': {
    title: 'Log Audit',
    subtitle: 'Riwayat ADMIN_OVERRIDE',
    icon: ScrollText,
  },
};

function navClass({ isActive }) {
  return [
    'group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200',
    isActive
      ? 'bg-gradient-to-r from-[#B8973A] to-[#D4B45F] text-[#1A1A1A] font-semibold shadow-lg shadow-black/30'
      : 'text-stone-300 hover:bg-white/[0.06] hover:text-white',
  ].join(' ');
}

function IthCredit({ compact = false }) {
  if (compact) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-[#B8973A]/25 bg-white p-3 shadow-sm">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#B8973A]/20 bg-white p-1">
          <img src="/logo-ith.png" alt="Logo ITH" className="h-full w-full object-contain" />
        </span>
        <p className="text-[11px] leading-relaxed text-slate-500">
          <span className="font-semibold text-[#1A1A1A]">Dikembangkan oleh Mahasiswa ITH</span>
          {' - '}
          Institut Teknologi Bacharuddin Jusuf Habibie
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#B8973A]/25 bg-white/[0.04] p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
          <img src="/logo-ith.png" alt="Logo ITH" className="h-full w-full object-contain" />
        </span>
        <p className="text-[11px] leading-relaxed text-stone-300">
          <span className="font-semibold text-[#D8BE7A]">Dikembangkan oleh Mahasiswa ITH</span>
          <span className="text-stone-500"> - </span>
          Institut Teknologi Bacharuddin Jusuf Habibie
        </p>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate, onClose }) {
  return (
    <>
      <div className="relative px-4 pt-5">
        <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-lg shadow-black/20">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center">
            <img
              src="/logo-kemenhaj.png"
              alt="Logo Kementerian Haji dan Umrah RI"
              className="h-full w-full object-contain"
            />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-[#B8973A]">
              KEMENHAJ RI
            </p>
            <p className="truncate text-sm font-bold leading-tight text-[#1A1A1A]">
              Presensi Edge-IoT
            </p>
            <p className="truncate text-[11px] text-slate-500">Kota Parepare</p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="absolute -right-1 top-6 rounded-lg bg-[#1A1A1A] p-1.5 text-stone-300 ring-1 ring-white/15 transition hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mx-4 mt-5 h-px bg-gradient-to-r from-transparent via-[#B8973A]/40 to-transparent" />

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
          Menu Utama
        </p>
        {MENU.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={navClass}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 border-t border-white/10 p-4">
        <IthCredit />
        <p className="px-1 text-[10px] leading-relaxed text-stone-500">
          Sistem Presensi Pendukung Berbasis Edge-IoT &middot; Kemenhaj Parepare
        </p>
      </div>
    </>
  );
}

function ServerStatus() {
  const [status, setStatus] = useState('memeriksa');

  useEffect(() => {
    let batal = false;

    async function periksa() {
      try {
        const res = await getHealth();
        if (!batal) setStatus(res?.status === 'OK' ? 'online' : 'offline');
      } catch {
        if (!batal) setStatus('offline');
      }
    }

    periksa();
    const timer = setInterval(periksa, 30000);
    return () => {
      batal = true;
      clearInterval(timer);
    };
  }, []);

  const online = status === 'online';
  const memeriksa = status === 'memeriksa';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset transition ${
        memeriksa
          ? 'bg-stone-50 text-stone-500 ring-stone-200'
          : online
            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
            : 'bg-red-50 text-red-700 ring-red-600/20'
      }`}
      title="Status koneksi ke server backend"
    >
      {memeriksa ? (
        <Activity className="h-3.5 w-3.5 animate-pulse" />
      ) : online ? (
        <Wifi className="h-3.5 w-3.5" />
      ) : (
        <WifiOff className="h-3.5 w-3.5" />
      )}
      <span className="hidden sm:inline">
        {memeriksa ? 'Memeriksa Server' : online ? 'Server Online' : 'Server Offline'}
      </span>
      <span className="sm:hidden">{memeriksa ? '...' : online ? 'Online' : 'Offline'}</span>
    </span>
  );
}

function RealtimeClock() {
  const [sekarang, setSekarang] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setSekarang(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const tanggal = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(sekarang);

  const jam = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(sekarang)
    .replace(/\./g, ':');

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-[#B8973A]/20 bg-white px-3 py-1.5 shadow-sm">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A1A1A] text-[#D8BE7A]">
        <Clock3 className="h-4 w-4" />
      </span>
      <div className="leading-tight">
        <p className="hidden text-[10px] font-medium capitalize text-slate-500 lg:block">{tanggal}</p>
        <p className="font-mono text-xs font-bold tabular-nums text-[#1A1A1A] sm:text-sm">
          {jam} <span className="text-[10px] font-semibold text-[#B8973A]">WITA</span>
        </p>
      </div>
    </div>
  );
}

export default function Layout() {
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const location = useLocation();
  const info = PAGE_INFO[location.pathname] || PAGE_INFO['/'];
  const PageIcon = info.icon;

  useEffect(() => {
    setMenuTerbuka(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuTerbuka) return undefined;
    const sebelumnya = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = sebelumnya;
    };
  }, [menuTerbuka]);

  return (
    <div className="flex min-h-screen bg-[#F8F9FA]">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-[#B8973A]/15 bg-[#1A1A1A] md:flex">
        <SidebarContent />
      </aside>

      {menuTerbuka && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={() => setMenuTerbuka(false)}
            className="absolute inset-0 h-full w-full bg-black/60 backdrop-blur-sm"
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-[#1A1A1A] shadow-2xl">
            <SidebarContent onNavigate={() => setMenuTerbuka(false)} onClose={() => setMenuTerbuka(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#B8973A]/15 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuTerbuka(true)}
                aria-label="Buka menu navigasi"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#B8973A]/25 bg-white text-[#1A1A1A] transition hover:bg-[#B8973A]/10 md:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <img
                src="/logo-kemenhaj.png"
                alt="Logo Kementerian Haji dan Umrah RI"
                className="h-9 w-9 shrink-0 object-contain md:hidden"
              />
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1A1A1A] text-[#D8BE7A] ring-1 ring-[#B8973A]/40 md:flex">
                <PageIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8973A] md:block">
                  Kementerian Haji dan Umrah RI &middot; Kota Parepare
                </p>
                <h1 className="truncate text-sm font-bold text-[#1A1A1A] sm:text-base">
                  {info.title}
                </h1>
                <p className="hidden truncate text-[11px] text-slate-500 sm:block">{info.subtitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span
                title="Tampilan prototype sudut pandang Admin TU"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#B8973A]/70 bg-[#1A1A1A] px-2.5 py-1 text-[10px] font-semibold text-[#D8BE7A] shadow-sm sm:text-[11px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#B8973A]" />
                Mode: Admin TU
              </span>
              <ServerStatus />
              <RealtimeClock />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="border-t border-[#B8973A]/15 bg-white px-4 py-4 md:hidden">
          <IthCredit compact />
        </footer>
      </div>
    </div>
  );
}
