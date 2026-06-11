import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import { User, Bell, Shield, Check, Sun, Moon } from 'lucide-react';

type Tab = 'profile' | 'notifications' | 'security';
const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'profile',       label: 'Profile',       icon: <User   size={16} /> },
  { id: 'notifications', label: 'Notifications',  icon: <Bell   size={16} /> },
  { id: 'security',      label: 'Security',       icon: <Shield size={16} /> },
];
const fieldCls = 'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/4 text-white font-medium text-[14px] placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed';
const labelCls = 'block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest';

const SettingsPage = () => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [tab, setTab] = useState<Tab>('profile');

  return (
    <div className="p-8 space-y-8 select-none">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Settings</h1>
        <p className="text-[14px] font-medium text-white/35 mt-1.5">Manage your account and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar nav */}
        <div className="w-full md:w-52 flex-shrink-0">
          <nav className="rounded-2xl border border-white/7 bg-white/[0.02] p-2 space-y-0.5">
            {tabs.map(t => (
              <button key={t.id} type="button" onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all ${
                  tab === t.id
                    ? 'bg-white/10 text-white border border-white/12'
                    : 'text-white/40 hover:text-white/70 hover:bg-white/5 border border-transparent'
                }`}>
                <span className={tab === t.id ? 'text-white/70' : 'text-white/25'}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 rounded-2xl border border-white/7 bg-white/[0.025] p-8">

          {/* Profile */}
          {tab === 'profile' && (
            <div className="space-y-7">
              <div>
                <h2 className="text-xl font-extrabold text-white mb-1">Profile</h2>
                <p className="text-[13px] text-white/35">Update your name and appearance.</p>
              </div>
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl border border-white/12 bg-white/8 text-white font-black text-2xl flex items-center justify-center flex-shrink-0">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="text-[14px] font-bold text-white/80">{user?.name || 'Your Name'}</p>
                  <p className="text-[12px] text-white/35 mt-0.5">{user?.email || 'your@email.com'}</p>
                  <button type="button" className="mt-2 px-3 py-1.5 rounded-lg border border-white/10 text-[12px] font-semibold text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">Change photo</button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div><label className={labelCls}>Full name</label><input type="text" defaultValue={user?.name || ''} className={fieldCls} placeholder="John Doe" /></div>
                <div><label className={labelCls}>Email</label><input type="email" defaultValue={user?.email || ''} disabled className={fieldCls} /></div>
              </div>
              {/* Theme */}
              <div className="flex items-center justify-between p-5 rounded-2xl border border-white/7 bg-white/3">
                <div>
                  <p className="text-[14px] font-bold text-white/70">Appearance</p>
                  <p className="text-[12px] text-white/30 mt-0.5">Currently <span className="font-bold text-white/50">{darkMode ? 'Dark' : 'Light'}</span> mode</p>
                </div>
                <button type="button" onClick={toggleTheme}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/12 bg-white/5 text-[13px] font-bold text-white/50 hover:text-white/80 hover:bg-white/8 transition-all">
                  {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                  {darkMode ? 'Switch to Light' : 'Switch to Dark'}
                </button>
              </div>
              <div className="pt-4 border-t border-white/7 flex justify-end">
                <button type="button" className="px-6 py-3 rounded-xl btn-primary text-[13px] font-bold">Save changes</button>
              </div>
            </div>
          )}

          {/* Notifications */}
          {tab === 'notifications' && (
            <div className="space-y-7">
              <div>
                <h2 className="text-xl font-extrabold text-white mb-1">Notifications</h2>
                <p className="text-[13px] text-white/35">Choose what alerts you receive.</p>
              </div>
              <div className="space-y-3">
                {[
                  { id: 'budget',   label: 'Budget Alerts',     desc: 'Notify when 80% of a budget limit is reached.',     def: true  },
                  { id: 'goals',    label: 'Goal Progress',      desc: 'Weekly updates on your savings goal progress.',     def: true  },
                  { id: 'market',   label: 'Market Insights',    desc: 'Weekly summaries of trends affecting your portfolio.', def: false },
                  { id: 'anomaly',  label: 'Spending Anomalies', desc: 'Alert when an unusual expense spike is detected.',   def: true  },
                ].map(item => (
                  <label key={item.id} htmlFor={item.id}
                    className="flex items-start gap-4 p-5 rounded-2xl border border-white/7 bg-white/[0.02] cursor-pointer hover:border-white/14 transition-all">
                    <div className="relative mt-0.5">
                      <input id={item.id} type="checkbox" defaultChecked={item.def} className="peer sr-only" />
                      <div className="w-5 h-5 rounded-md border-2 border-white/15 peer-checked:border-white/60 peer-checked:bg-white/15 transition-all flex items-center justify-center">
                        <Check size={10} className="text-white/70 opacity-0 peer-checked:opacity-100" />
                      </div>
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-white/70">{item.label}</p>
                      <p className="text-[12px] text-white/35 mt-0.5">{item.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="pt-4 border-t border-white/7 flex justify-end">
                <button type="button" className="px-6 py-3 rounded-xl btn-primary text-[13px] font-bold">Save preferences</button>
              </div>
            </div>
          )}

          {/* Security */}
          {tab === 'security' && (
            <div className="space-y-7">
              <div>
                <h2 className="text-xl font-extrabold text-white mb-1">Security</h2>
                <p className="text-[13px] text-white/35">Update your password.</p>
              </div>
              <div className="max-w-sm space-y-5">
                {[{ id: 'cur', label: 'Current password', auto: 'current-password' },{ id: 'new', label: 'New password', auto: 'new-password' },{ id: 'con', label: 'Confirm new password', auto: 'new-password' }].map(f => (
                  <div key={f.id}><label htmlFor={f.id} className={labelCls}>{f.label}</label><input id={f.id} type="password" autoComplete={f.auto} placeholder="••••••••" className={fieldCls} /></div>
                ))}
              </div>
              <div className="p-5 rounded-2xl border border-white/7 bg-white/3 flex gap-3">
                <Shield size={16} className="text-white/35 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-bold text-white/55">Password requirements</p>
                  <p className="text-[12px] text-white/30 mt-0.5">At least 8 characters including a number and special character.</p>
                </div>
              </div>
              <div className="pt-4 border-t border-white/7 flex justify-end">
                <button type="button" className="px-6 py-3 rounded-xl btn-primary text-[13px] font-bold">Update password</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
