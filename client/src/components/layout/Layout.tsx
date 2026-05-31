import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Target,
  Briefcase,
  Eye,
  BarChart3,
  FlaskConical,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  TrendingUp
} from 'lucide-react';

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { darkMode, toggleTheme } = useTheme();

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={22} /> },
    { name: 'Transactions', path: '/transactions', icon: <ArrowLeftRight size={22} /> },
    { name: 'Budgets', path: '/budgets', icon: <PiggyBank size={22} /> },
    { name: 'Savings Goals', path: '/goals', icon: <Target size={22} /> },
    { name: 'Portfolio', path: '/portfolio', icon: <Briefcase size={22} /> },
    { name: 'Watchlist', path: '/watchlist', icon: <Eye size={22} /> },
    { name: 'Reports', path: '/reports', icon: <BarChart3 size={22} /> },
    { name: 'Money Lab', path: '/money-lab', icon: <FlaskConical size={22} /> },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden font-sans select-none bg-gray-50/50 dark:bg-black/95">
      {/* Dynamic blurred background accents for glass effect */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/10 dark:bg-violet-500/5 blur-[120px] pointer-events-none" />

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 glass-deep text-slate-800 dark:text-slate-100 transform transition-all duration-300 ease-out lg:static lg:translate-x-0 flex flex-col justify-between ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-[calc(100vh-140px)]">
          {/* Logo / Header */}
          <div className="flex items-center justify-between h-20 px-6 border-b border-gray-200/50 dark:border-gray-800/40">
            <Link to="/dashboard" className="flex items-center gap-3">
              <img src="/favicon.png" className="w-10 h-10 object-contain rounded-xl shadow-md shadow-indigo-500/10" alt="Logo" />
              <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                FinTrack Pro
              </span>
            </Link>
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={22} />
            </button>
          </div>

          {/* Navigation Links with larger text sizes */}
          <nav className="p-4 space-y-2 overflow-y-auto no-scrollbar flex-1">
            {navLinks.map((link) => {
              const isActive = location.pathname.startsWith(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 font-bold shadow-sm border border-indigo-500/20'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-slate-100 hover:bg-gray-100/70 dark:hover:bg-gray-800/40 border border-transparent'
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className={`mr-4 ${isActive ? 'text-indigo-500' : 'text-slate-400'}`}>
                    {link.icon}
                  </span>
                  <span className="text-[15px] font-semibold">{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200/50 dark:border-gray-800/40 bg-gray-50/30 dark:bg-black/10">
          <Link
            to="/settings"
            className="flex items-center px-4 py-3 rounded-xl text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-slate-100 hover:bg-gray-100/70 dark:hover:bg-gray-800/40 transition-all duration-200 border border-transparent"
          >
            <Settings size={22} className="mr-4 text-slate-400" />
            <span className="text-[15px] font-semibold">Settings</span>
          </Link>

          <button
            type="button"
            onClick={logout}
            className="flex items-center w-full px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-500/10 dark:hover:bg-rose-500/15 transition-all duration-200 border border-transparent hover:border-rose-500/10"
          >
            <LogOut size={22} className="mr-4 text-rose-400" />
            <span className="text-[15px] font-semibold">Logout</span>
          </button>

          {/* User profile card at the bottom */}
          <div className="flex items-center gap-3 mt-4 px-3 py-2.5 rounded-xl bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/5">
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 text-white font-bold flex items-center justify-center border border-indigo-500/20 text-base shadow-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-bold text-slate-800 dark:text-slate-200 truncate">
                {user?.name || 'Alex Carter'}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wide uppercase">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 overflow-hidden relative">
        {/* Top Navbar */}
        <header className="flex items-center justify-between h-20 px-8 glass border-b border-gray-200/50 dark:border-gray-800/40 bg-white/80 dark:bg-black/80">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-800/60"
            >
              <Menu size={24} />
            </button>
            <div className="hidden sm:flex items-center gap-2.5 px-3 py-2 w-72 rounded-xl bg-gray-100/60 dark:bg-gray-900/60 border border-gray-200/50 dark:border-gray-800/40 focus-within:border-indigo-500/40 transition-all duration-200">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search assets..."
                className="bg-transparent border-none outline-none text-[15px] w-full text-slate-800 dark:text-slate-100 placeholder-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle switch */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-slate-800 transition-colors duration-300 focus:outline-none"
              >
                <span className="sr-only">Toggle theme</span>
                <span
                  className={`${
                    darkMode ? 'translate-x-6 bg-indigo-500' : 'translate-x-1 bg-white'
                  } inline-block h-4 w-4 transform rounded-full transition-transform duration-300 flex items-center justify-center text-[10px]`}
                >
                  {darkMode ? '🌙' : '☀️'}
                </span>
              </button>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 hidden sm:inline uppercase tracking-wide">
                {darkMode ? 'Dark' : 'Light'}
              </span>
            </div>

            {/* Notification Bell */}
            <button className="relative p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-800/60 transition-colors">
              <Bell size={22} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-rose-500 border border-white dark:border-black" />
            </button>

            {/* Avatar quick access */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 text-white font-bold flex items-center justify-center shadow-md shadow-indigo-500/10">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        {/* Page Content with scroll snap configuration */}
        <main className="flex-1 overflow-y-auto no-scrollbar scroll-snap-y">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
