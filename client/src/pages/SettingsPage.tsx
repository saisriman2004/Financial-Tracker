import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, Bell, Database, Download, Lock, Shield, Trash2, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { accountApi, apiErrorMessage, type Account, type NotificationPrefs } from '../services/accountApi';
import { isClerkConfigured } from '../lib/clerk';
import { ClerkAvatar, ClerkProfileButton } from '../components/auth/ClerkProfileButton';

type Tab = 'profile' | 'notifications' | 'security' | 'data';
const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'profile', label: 'Profile', icon: <User size={16} /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
  { id: 'security', label: 'Security', icon: <Shield size={16} /> },
  { id: 'data', label: 'Data & privacy', icon: <Database size={16} /> },
];

const fieldCls =
  'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/4 text-white font-medium text-[14px] placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed';
const labelCls = 'block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest';
const cardCls = 'p-5 rounded-2xl border border-white/7 bg-white/[0.02]';

const SectionHeader = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div>
    <h2 className="mb-1 text-xl font-extrabold text-white">{title}</h2>
    <p className="text-[13px] text-white/35">{subtitle}</p>
  </div>
);

const DemoNote = () => (
  <div className="flex gap-3 rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-4 text-[13px] text-amber-100/70">
    <AlertTriangle size={16} className="mt-0.5 flex-shrink-0 text-amber-300/70" />
    <p>You're using the shared demo account, so this can't be changed. Create your own free account to save settings.</p>
  </div>
);

const NOTIFICATION_OPTIONS: { id: keyof NotificationPrefs; label: string; desc: string }[] = [
  { id: 'budget', label: 'Budget alerts', desc: 'When you reach 80% of a budget, and when you go over.' },
  { id: 'bills', label: 'Upcoming bills', desc: 'A heads-up a week before a recurring charge is due.' },
  { id: 'anomaly', label: 'Unusual charges', desc: 'A charge far above what you normally spend in that category.' },
  { id: 'goals', label: 'Savings goals', desc: 'When a goal deadline is close, and when you reach a goal.' },
];

const Toggle = ({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) => (
  <button
    id={id}
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative h-6 w-11 flex-shrink-0 rounded-full border transition-colors ${
      checked ? 'border-white/40 bg-white/80' : 'border-white/12 bg-white/8'
    }`}
  >
    <span className={`absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all ${checked ? 'left-[22px] bg-[#0a0a0a]' : 'left-0.5 bg-white/50'}`} />
  </button>
);

const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const [params] = useSearchParams();
  const requested = params.get('tab');
  const [tab, setTab] = useState<Tab>(tabs.some((t) => t.id === requested) ? (requested as Tab) : 'profile');
  const [account, setAccount] = useState<Account | null>(null);
  const [name, setName] = useState('');
  const [prefs, setPrefs] = useState<NotificationPrefs | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [deleteText, setDeleteText] = useState('');

  useEffect(() => {
    let active = true;
    accountApi
      .get()
      .then((result) => {
        if (!active) return;
        setAccount(result);
        setName(result.name);
        setPrefs(result.notificationPrefs);
      })
      .catch(() => active && toast.error('Could not load your settings'));
    return () => {
      active = false;
    };
  }, []);

  const isDemo = account?.isDemo ?? false;
  const usesClerk = isClerkConfigured && account?.authProvider === 'clerk';
  const initial = (account?.name || user?.name || 'U').charAt(0).toUpperCase();

  const run = async (key: string, task: () => Promise<void>) => {
    setSaving(key);
    try {
      await task();
    } finally {
      setSaving(null);
    }
  };

  const saveProfile = () =>
    run('profile', async () => {
      try {
        const updated = await accountApi.updateProfile(name.trim());
        setAccount((a) => (a ? { ...a, name: updated.name } : a));
        updateUser?.({ name: updated.name });
        toast.success('Profile saved');
      } catch (error) {
        toast.error(apiErrorMessage(error, 'Could not save your profile'));
      }
    });

  const savePrefs = () =>
    run('prefs', async () => {
      if (!prefs) return;
      try {
        await accountApi.updatePreferences(prefs);
        setAccount((a) => (a ? { ...a, notificationPrefs: prefs } : a));
        toast.success('Notification preferences saved');
      } catch (error) {
        toast.error(apiErrorMessage(error, 'Could not save preferences'));
      }
    });

  const changePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.next.length < 8) return toast.error('New password must be at least 8 characters');
    if (passwords.next !== passwords.confirm) return toast.error("New passwords don't match");
    return run('password', async () => {
      try {
        await accountApi.changePassword(passwords.current, passwords.next);
        setPasswords({ current: '', next: '', confirm: '' });
        toast.success('Password updated');
      } catch (error) {
        toast.error(apiErrorMessage(error, 'Could not update your password'));
      }
    });
  };

  const exportData = () =>
    run('export', async () => {
      try {
        const blob = await accountApi.exportData();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `fintrack-export-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('Your data is downloading');
      } catch (error) {
        toast.error(apiErrorMessage(error, 'Could not export your data'));
      }
    });

  const deleteAccount = () =>
    run('delete', async () => {
      try {
        await accountApi.deleteAccount();
        toast.success('Your account and data were deleted');
        await logout();
      } catch (error) {
        toast.error(apiErrorMessage(error, 'Could not delete your account'));
      }
    });

  const prefsChanged = prefs && account && JSON.stringify(prefs) !== JSON.stringify(account.notificationPrefs);
  const nameChanged = account && name.trim() !== account.name;

  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Settings</h1>
        <p className="mt-1.5 text-[14px] font-medium text-white/35">Manage your account, alerts and data.</p>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <div className="w-full flex-shrink-0 md:w-56">
          <nav className="space-y-0.5 rounded-2xl border border-white/7 bg-white/[0.02] p-2" aria-label="Settings sections">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] font-semibold transition-all ${
                  tab === t.id ? 'border-white/12 bg-white/10 text-white' : 'border-transparent text-white/40 hover:bg-white/5 hover:text-white/70'
                }`}
              >
                <span className={tab === t.id ? 'text-white/70' : 'text-white/25'}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 rounded-2xl border border-white/7 bg-white/[0.025] p-8">
          {!account ? (
            <div className="space-y-4" aria-hidden>
              <div className="h-6 w-40 animate-pulse rounded bg-white/[0.06]" />
              <div className="h-4 w-72 animate-pulse rounded bg-white/[0.05]" />
              <div className="h-24 animate-pulse rounded-2xl bg-white/[0.04]" />
            </div>
          ) : (
            <>
              {tab === 'profile' && (
                <div className="space-y-7">
                  <SectionHeader title="Profile" subtitle="How your name appears across FinTrack." />
                  {isDemo && <DemoNote />}
                  <div className="flex items-center gap-5">
                    {usesClerk ? (
                      <ClerkAvatar
                        fallback={initial}
                        className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/8 text-2xl font-black text-white"
                      />
                    ) : (
                      <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/8 text-2xl font-black text-white">
                        {initial}
                      </div>
                    )}
                    <div>
                      <p className="text-[14px] font-bold text-white/80">{account.name}</p>
                      <p className="mt-0.5 text-[12px] text-white/35">{account.email}</p>
                      {usesClerk && (
                        <ClerkProfileButton className="mt-2 rounded-lg border border-white/10 px-3 py-1.5 text-[12px] font-semibold text-white/50 transition-all hover:bg-white/5 hover:text-white/80">
                          Change photo or email
                        </ClerkProfileButton>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className={labelCls}>Full name</label>
                      <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} disabled={isDemo} className={fieldCls} maxLength={80} />
                    </div>
                    <div>
                      <label htmlFor="email" className={labelCls}>Email</label>
                      <input id="email" type="email" value={account.email} disabled className={fieldCls} />
                    </div>
                  </div>
                  <div className="flex justify-end border-t border-white/7 pt-4">
                    <button
                      type="button"
                      onClick={saveProfile}
                      disabled={isDemo || !nameChanged || name.trim().length < 2 || saving === 'profile'}
                      className="btn-primary rounded-xl px-6 py-3 text-[13px] font-bold"
                    >
                      {saving === 'profile' ? 'Saving…' : 'Save changes'}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'notifications' && prefs && (
                <div className="space-y-7">
                  <SectionHeader title="Notifications" subtitle="Choose what the bell in the top bar tells you about." />
                  <div className="space-y-3">
                    {NOTIFICATION_OPTIONS.map((item) => (
                      <div key={item.id} className={`${cardCls} flex items-center justify-between gap-4`}>
                        <label htmlFor={`pref-${item.id}`} className="cursor-pointer">
                          <p className="text-[14px] font-bold text-white/75">{item.label}</p>
                          <p className="mt-0.5 text-[12px] text-white/35">{item.desc}</p>
                        </label>
                        <Toggle id={`pref-${item.id}`} checked={prefs[item.id]} onChange={(v) => setPrefs({ ...prefs, [item.id]: v })} />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end border-t border-white/7 pt-4">
                    <button type="button" onClick={savePrefs} disabled={!prefsChanged || saving === 'prefs'} className="btn-primary rounded-xl px-6 py-3 text-[13px] font-bold">
                      {saving === 'prefs' ? 'Saving…' : 'Save preferences'}
                    </button>
                  </div>
                </div>
              )}

              {tab === 'security' && (
                <div className="space-y-7">
                  <SectionHeader title="Security" subtitle="Your password and sign-in protection." />
                  {isDemo ? (
                    <DemoNote />
                  ) : usesClerk ? (
                    <div className={`${cardCls} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
                      <div className="flex gap-3">
                        <Lock size={18} className="mt-0.5 flex-shrink-0 text-white/40" />
                        <div>
                          <p className="text-[14px] font-bold text-white/75">Password, 2-step verification and devices</p>
                          <p className="mt-0.5 text-[12px] text-white/35">Managed securely by Clerk, including breached-password checks and signing out other devices.</p>
                        </div>
                      </div>
                      <ClerkProfileButton className="btn-primary flex-shrink-0 rounded-xl px-5 py-2.5 text-[13px] font-bold">Manage security</ClerkProfileButton>
                    </div>
                  ) : account.canChangePassword ? (
                    <form onSubmit={changePassword} className="space-y-6">
                      <div className="max-w-sm space-y-5">
                        {[
                          { id: 'current', label: 'Current password', auto: 'current-password' },
                          { id: 'next', label: 'New password', auto: 'new-password' },
                          { id: 'confirm', label: 'Confirm new password', auto: 'new-password' },
                        ].map((f) => (
                          <div key={f.id}>
                            <label htmlFor={`pw-${f.id}`} className={labelCls}>{f.label}</label>
                            <input
                              id={`pw-${f.id}`}
                              type="password"
                              autoComplete={f.auto}
                              value={passwords[f.id as keyof typeof passwords]}
                              onChange={(e) => setPasswords({ ...passwords, [f.id]: e.target.value })}
                              className={fieldCls}
                            />
                          </div>
                        ))}
                      </div>
                      <p className="text-[12px] text-white/35">Use at least 8 characters. A passphrase of a few unrelated words is strong and easy to remember.</p>
                      <div className="flex justify-end border-t border-white/7 pt-4">
                        <button
                          type="submit"
                          disabled={!passwords.current || !passwords.next || saving === 'password'}
                          className="btn-primary rounded-xl px-6 py-3 text-[13px] font-bold"
                        >
                          {saving === 'password' ? 'Updating…' : 'Update password'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p className="text-[13px] text-white/40">Your password is managed by your sign-in provider.</p>
                  )}
                </div>
              )}

              {tab === 'data' && (
                <div className="space-y-7">
                  <SectionHeader title="Data & privacy" subtitle="Your data belongs to you. Take it with you or delete it." />

                  <div className={`${cardCls} space-y-2 text-[13px] leading-relaxed text-white/50`}>
                    <p className="text-[14px] font-bold text-white/75">What we share, and with whom</p>
                    <p>
                      Statement files are read in memory and never stored. When AI features are on, transaction descriptions and amounts
                      are sent to OpenAI to categorize them, and Spending Insights sends monthly totals only. Your name, email and
                      account details are never sent to OpenAI.
                    </p>
                    {usesClerk && <p>Sign-in is handled by Clerk, which stores your email and login details.</p>}
                  </div>

                  <div className={`${cardCls} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
                    <div>
                      <p className="text-[14px] font-bold text-white/75">Export your data</p>
                      <p className="mt-0.5 text-[12px] text-white/35">Every transaction, budget, goal, holding and rule, as a JSON file.</p>
                    </div>
                    <button type="button" onClick={exportData} disabled={saving === 'export'} className="btn-secondary inline-flex flex-shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-bold">
                      <Download size={14} /> {saving === 'export' ? 'Preparing…' : 'Download'}
                    </button>
                  </div>

                  <div className="space-y-4 rounded-2xl border border-red-400/20 bg-red-400/[0.03] p-5">
                    <div>
                      <p className="text-[14px] font-bold text-red-200/90">Delete account</p>
                      <p className="mt-0.5 text-[12px] text-white/40">
                        Permanently deletes your account and all of your data. This cannot be undone. Export your data first if you want a copy.
                      </p>
                    </div>
                    {isDemo ? (
                      <DemoNote />
                    ) : (
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                          value={deleteText}
                          onChange={(e) => setDeleteText(e.target.value)}
                          placeholder="Type DELETE to confirm"
                          aria-label="Type DELETE to confirm"
                          className={`${fieldCls} sm:max-w-xs`}
                        />
                        <button
                          type="button"
                          onClick={deleteAccount}
                          disabled={deleteText !== 'DELETE' || saving === 'delete'}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500/80 px-5 py-3 text-[13px] font-bold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Trash2 size={14} /> {saving === 'delete' ? 'Deleting…' : 'Delete my account'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
