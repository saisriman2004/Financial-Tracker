import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import { User, Bell, Shield, Check } from 'lucide-react';

type Tab = 'profile' | 'notifications' | 'security';

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'profile',       label: 'Profile',       icon: <User size={17} />    },
  { id: 'notifications', label: 'Notifications',  icon: <Bell size={17} />    },
  { id: 'security',      label: 'Security',       icon: <Shield size={17} />  },
];

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/60 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all';

const SettingsPage = () => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('profile');

  return (
    <div className="scroll-snap-section p-8 space-y-8 select-none">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5">
          Manage your account and preferences.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-7">

        {/* ── Sidebar nav ─────────────────────────────── */}
        <div className="w-full md:w-60 flex-shrink-0">
          <nav className="glass rounded-2xl border border-gray-200/60 dark:border-white/5 p-2 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-bold transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-gray-100/60 dark:hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className={activeTab === tab.id ? 'text-indigo-500' : 'text-slate-400'}>
                  {tab.icon}
                </span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* ── Content panel ───────────────────────────── */}
        <div className="flex-1 glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-8">

          {/* ── Profile ───────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1">Profile Settings</h2>
                <p className="text-[14px] text-slate-400 font-medium">Update your name and manage your account details.</p>
              </div>

              {/* Avatar section */}
              <div className="flex items-center gap-5">
                <div className="w-18 h-18 w-[72px] h-[72px] rounded-2xl bg-gradient-to-tr from-violet-500 to-indigo-500 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 flex-shrink-0">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{user?.name || 'Your Name'}</p>
                  <p className="text-[13px] text-slate-400 mt-0.5">{user?.email || 'your@email.com'}</p>
                  <button
                    type="button"
                    className="mt-2.5 px-4 py-1.5 rounded-lg border border-gray-200 dark:border-white/10 text-[13px] font-bold text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
                  >
                    Change photo
                  </button>
                </div>
              </div>

              {/* Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                    Full Name
                  </label>
                  <input type="text" defaultValue={user?.name || ''} className={inputClass} placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                    Email Address
                  </label>
                  <input
                    type="email"
                    defaultValue={user?.email || ''}
                    disabled
                    className={`${inputClass} opacity-50 cursor-not-allowed`}
                  />
                </div>
              </div>

              {/* Theme toggle */}
              <div className="flex items-center justify-between p-5 rounded-2xl bg-gray-50/60 dark:bg-white/4 border border-gray-200/60 dark:border-white/6">
                <div>
                  <p className="text-[14px] font-bold text-slate-800 dark:text-slate-200">Appearance</p>
                  <p className="text-[13px] text-slate-400 mt-0.5">
                    Currently: <span className="font-bold text-indigo-500">{darkMode ? 'Dark mode' : 'Light mode'}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="relative inline-flex h-7 w-14 items-center rounded-full bg-gray-200 dark:bg-slate-800 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  role="switch"
                  aria-checked={darkMode}
                >
                  <span className="sr-only">Toggle dark mode</span>
                  <span
                    className={`${
                      darkMode ? 'translate-x-8 bg-indigo-500' : 'translate-x-1 bg-white'
                    } inline-flex h-5 w-5 transform rounded-full shadow-md transition-transform duration-300 items-center justify-center text-[10px]`}
                  >
                    {darkMode ? '🌙' : '☀️'}
                  </span>
                </button>
              </div>

              <div className="pt-2 border-t border-gray-200/50 dark:border-white/8 flex justify-end">
                <button
                  type="button"
                  className="px-6 py-3 rounded-xl gradient-btn text-[14px] font-bold text-white"
                >
                  Save changes
                </button>
              </div>
            </div>
          )}

          {/* ── Notifications ─────────────────────────── */}
          {activeTab === 'notifications' && (
            <div className="space-y-7">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1">Notifications</h2>
                <p className="text-[14px] text-slate-400 font-medium">Choose what alerts you want to receive.</p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    id: 'budget-alerts',
                    title: 'Budget Alerts',
                    desc: 'Get notified when you exceed 80% of a monthly budget limit.',
                    defaultChecked: true,
                  },
                  {
                    id: 'goal-progress',
                    title: 'Goal Progress',
                    desc: 'Weekly updates on your savings goals and milestones.',
                    defaultChecked: true,
                  },
                  {
                    id: 'market-news',
                    title: 'Market Insights',
                    desc: 'Weekly summaries of market trends affecting your portfolio.',
                    defaultChecked: false,
                  },
                  {
                    id: 'anomaly-alerts',
                    title: 'Spending Anomalies',
                    desc: 'Instant alert when Money Lab detects an unusual expense spike.',
                    defaultChecked: true,
                  },
                ].map((item) => (
                  <label
                    key={item.id}
                    htmlFor={item.id}
                    className="flex items-start gap-4 p-5 rounded-2xl bg-gray-50/60 dark:bg-white/4 border border-gray-200/60 dark:border-white/6 cursor-pointer hover:border-indigo-500/20 transition-all group"
                  >
                    <div className="relative mt-0.5">
                      <input
                        id={item.id}
                        name={item.id}
                        type="checkbox"
                        defaultChecked={item.defaultChecked}
                        className="peer sr-only"
                      />
                      <div className="w-5 h-5 rounded-md border-2 border-gray-300 dark:border-white/20 peer-checked:border-indigo-500 peer-checked:bg-indigo-500 transition-all flex items-center justify-center">
                        <Check size={11} className="text-white opacity-0 peer-checked:opacity-100" />
                      </div>
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {item.title}
                      </p>
                      <p className="text-[13px] text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="pt-2 border-t border-gray-200/50 dark:border-white/8 flex justify-end">
                <button type="button" className="px-6 py-3 rounded-xl gradient-btn text-[14px] font-bold text-white">
                  Save preferences
                </button>
              </div>
            </div>
          )}

          {/* ── Security ──────────────────────────────── */}
          {activeTab === 'security' && (
            <div className="space-y-7">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1">Security</h2>
                <p className="text-[14px] text-slate-400 font-medium">Update your password to keep your account safe.</p>
              </div>

              <div className="max-w-sm space-y-5">
                {[
                  { id: 'current-pw', label: 'Current Password', auto: 'current-password' },
                  { id: 'new-pw',     label: 'New Password',     auto: 'new-password'     },
                  { id: 'confirm-pw', label: 'Confirm New Password', auto: 'new-password' },
                ].map((field) => (
                  <div key={field.id}>
                    <label
                      htmlFor={field.id}
                      className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide"
                    >
                      {field.label}
                    </label>
                    <input
                      id={field.id}
                      type="password"
                      autoComplete={field.auto}
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-amber-500/6 border border-amber-500/15 flex gap-3">
                <Shield size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-bold text-amber-300">Password requirements</p>
                  <p className="text-[13px] text-slate-400 mt-0.5">
                    Use at least 8 characters, including a number and a special character for a strong password.
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-200/50 dark:border-white/8 flex justify-end">
                <button type="button" className="px-6 py-3 rounded-xl gradient-btn text-[14px] font-bold text-white">
                  Update password
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
