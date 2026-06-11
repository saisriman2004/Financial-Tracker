import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard, ArrowLeftRight, PiggyBank, Target,
  Briefcase, Eye, BarChart3, FlaskConical, Settings,
  LogOut, Menu, X, Bell, Search, Sun, Moon,
} from 'lucide-react';

const navLinks = [
  { name: 'Dashboard',     path: '/dashboard',    icon: <LayoutDashboard size={18} /> },
  { name: 'Transactions',  path: '/transactions', icon: <ArrowLeftRight  size={18} /> },
  { name: 'Budgets',       path: '/budgets',      icon: <PiggyBank       size={18} /> },
  { name: 'Savings Goals', path: '/goals',        icon: <Target          size={18} /> },
  { name: 'Portfolio',     path: '/portfolio',    icon: <Briefcase       size={18} /> },
  { name: 'Watchlist',     path: '/watchlist',    icon: <Eye             size={18} /> },
  { name: 'Reports',       path: '/reports',      icon: <BarChart3       size={18} /> },
  { name: 'Money Lab',     path: '/money-lab',    icon: <FlaskConical    size={18} /> },
];

const Layout = () => {
  const { user, logout }   = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const location           = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initial = user?.name?.charAt(0)?.toUpperCase() || 'U';

  return (
    <div className={`flex h-screen w-screen overflow-hidden font-sans select-none ${
      darkMode ? 'dark bg-[#080808]' : 'bg-[#f5f5f5]'
    }`}>

      {/* ── Mobile overlay ──────────────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ══════════════ SIDEBAR ══════════════ */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col justify-between
        glass-deep border-r border-white/6 dark:border-white/6
        transform transition-transform duration-300 ease-out
        lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Logo */}
        <div>
          <div className="flex items-center justify-between h-16 px-5 border-b border-white/6">
            <Link to="/dashboard" className="flex items-center gap-2.5 group">
              <img src="/favicon.png" className="w-7 h-7 rounded-lg object-contain opacity-80" alt="FinTrack Pro" />
              <span className="text-[14px] font-extrabold tracking-tight text-white/90 dark:text-white/90 text-gray-900">
                FinTrack Pro
              </span>
            </Link>
            <button
              type="button"
              className="lg:hidden p-1.5 rounded-lg text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav links */}
          <nav className="p-3 space-y-0.5 overflow-y-auto no-scrollbar">
            {navLinks.map(link => {
              const active = location.pathname.startsWith(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 text-[13px] font-semibold ${
                    active
                      ? 'bg-white/10 text-white dark:text-white border border-white/12'
                      : 'text-white/40 dark:text-white/40 hover:text-white/80 dark:hover:text-white/70 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <span className={active ? 'text-white/80' : 'text-white/30'}>{link.icon}</span>
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/6 space-y-0.5">
          <Link
            to="/settings"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-white/40 hover:text-white/70 hover:bg-white/5 transition-all border border-transparent"
          >
            <Settings size={18} className="text-white/25" />
            Settings
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex items-center w-full gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-white/40 hover:text-red-400/70 hover:bg-white/5 transition-all border border-transparent"
          >
            <LogOut size={18} className="text-white/25" />
            Logout
          </button>

          {/* User chip */}
          <div className="flex items-center gap-3 px-3.5 py-3 mt-1 rounded-xl bg-white/4 border border-white/7">
            <div className="w-9 h-9 rounded-full bg-white/12 border border-white/15 text-white font-bold flex items-center justify-center text-[13px] flex-shrink-0">
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-white/85 truncate">{user?.name || 'User'}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-white/40 animate-soft-pulse" />
                <span className="text-[10px] font-bold text-white/30 tracking-wider uppercase">Active</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ══════════════ MAIN ══════════════ */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* Top bar */}
        <header className="flex items-center justify-between h-16 px-6 border-b border-white/6 bg-[#080808]/80 dark:bg-[#080808]/80 backdrop-blur-xl flex-shrink-0">
          <div className="flex items-center gap-4">
            {/* Hamburger (mobile) */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
            >
              <Menu size={20} />
            </button>

            {/* Search */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 w-64 rounded-xl bg-white/4 border border-white/8 focus-within:border-white/20 transition-colors">
              <Search size={15} className="text-white/30 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search…"
                className="bg-transparent border-none outline-none text-[13px] w-full text-white/70 placeholder-white/25"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Notifications */}
            <button className="relative p-2.5 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors">
              <Bell size={17} />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-white/70 border border-[#080808]" />
            </button>

            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-white/12 border border-white/15 text-white font-bold flex items-center justify-center text-[12px]">
              {initial}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto no-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
