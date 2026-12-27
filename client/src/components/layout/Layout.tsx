import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Settings, LogOut, Menu, X, Search } from 'lucide-react';
import { navLinks } from './navLinks';
import NotificationBell from './NotificationBell';
import CommandPalette from './CommandPalette';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

const Layout = () => {
  const { user, logout } = useAuth();
  const location         = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Cmd/Ctrl+K opens search from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const initial = user?.name?.charAt(0)?.toUpperCase() || 'U';

  return (
    <div className="flex h-screen w-screen overflow-hidden font-sans select-none bg-[#080808]">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ══ SIDEBAR ══════════════════════════════════════════════ */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-60 flex flex-col justify-between
        bg-[#0a0a0a] border-r border-white/6
        transform transition-transform duration-300 ease-out
        lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>

        {/* Top */}
        <div className="flex flex-col min-h-0">
          {/* Logo */}
          <div className="flex items-center justify-between h-14 px-5 border-b border-white/6 flex-shrink-0">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <img src="/favicon.png" className="w-7 h-7 rounded-lg object-contain opacity-80" alt="FinTrack Pro" />
              <span className="text-[14px] font-extrabold tracking-tight text-white/90">
                FinTrack Pro
              </span>
            </Link>
            <button
              type="button"
              className="lg:hidden p-1.5 rounded-lg text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={17} />
            </button>
          </div>

          {/* Nav */}
          <nav className="p-3 space-y-0.5 overflow-y-auto no-scrollbar flex-1">
            {navLinks.map(link => {
              const active = location.pathname.startsWith(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 text-[13px] font-semibold ${
                    active
                      ? 'bg-white/10 text-white border border-white/14'
                      : 'text-white/40 hover:text-white/75 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <span className={active ? 'text-white/75' : 'text-white/25'}>
                    {link.icon}
                  </span>
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom */}
        <div className="p-3 border-t border-white/6 space-y-0.5 flex-shrink-0">
          <Link
            to="/settings"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-white/40 hover:text-white/70 hover:bg-white/5 transition-all border border-transparent"
          >
            <Settings size={17} className="text-white/25" />
            Settings
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex items-center w-full gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-white/40 hover:text-red-400/80 hover:bg-white/5 transition-all border border-transparent"
          >
            <LogOut size={17} className="text-white/25" />
            Logout
          </button>

          {/* User chip */}
          <div className="flex items-center gap-3 px-3.5 py-3 mt-1 rounded-xl bg-white/4 border border-white/7">
            <div className="w-8 h-8 rounded-full bg-white/12 border border-white/15 text-white font-bold flex items-center justify-center text-[13px] flex-shrink-0">
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-white/80 truncate">{user?.name || 'User'}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400/70 animate-pulse" />
                <span className="text-[10px] font-bold text-white/25 tracking-wider uppercase">Active</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ══ MAIN ════════════════════════════════════════════════ */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">

        {/* Topbar */}
        <header className="flex items-center justify-between h-14 px-6 border-b border-white/6 bg-[#080808]/95 backdrop-blur-xl flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
            >
              <Menu size={19} />
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-2 w-64 rounded-xl bg-white/4 border border-white/8 hover:border-white/16 text-left transition-colors"
            >
              <Search size={14} className="text-white/30 flex-shrink-0" />
              <span className="flex-1 text-[13px] text-white/30">Search…</span>
              <kbd className="rounded-md border border-white/10 px-1.5 py-0.5 text-[10px] font-bold text-white/35">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
              className="sm:hidden p-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
            >
              <Search size={18} />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell />
            {/* Avatar */}
            <Link
              to="/settings"
              aria-label="Account settings"
              className="w-8 h-8 rounded-full bg-white/12 border border-white/15 text-white font-bold flex items-center justify-center text-[12px] hover:border-white/30 transition-colors"
            >
              {initial}
            </Link>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto no-scrollbar">
          <Outlet />
        </main>
        {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
      </div>
    </div>
  );
};

export default Layout;
