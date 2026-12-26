import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertOctagon, AlertTriangle, Bell, CalendarClock, CheckCircle2, Settings } from 'lucide-react';
import { accountApi, type AppNotification } from '../../services/accountApi';

const SEEN_KEY = 'fintrack:seenNotifications';
const REFRESH_MS = 5 * 60 * 1000;

const readSeen = (): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'));
  } catch {
    return new Set();
  }
};

const iconFor = (n: AppNotification) => {
  if (n.severity === 'critical') return <AlertOctagon size={16} className="text-red-300" />;
  if (n.severity === 'warning') return <AlertTriangle size={16} className="text-amber-300" />;
  if (n.severity === 'success') return <CheckCircle2 size={16} className="text-emerald-300" />;
  return <CalendarClock size={16} className="text-sky-300" />;
};

/** Top-bar bell: real alerts from /api/notifications, with unread tracking. */
const NotificationBell = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [seen, setSeen] = useState<Set<string>>(readSeen);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    accountApi.notifications().then(setItems).catch(() => setItems((current) => current ?? []));
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const unread = (items ?? []).filter((n) => !seen.has(n.id));

  const markAllRead = () => {
    // Keep only ids that still exist so storage never grows without bound.
    const next = new Set((items ?? []).map((n) => n.id));
    localStorage.setItem(SEEN_KEY, JSON.stringify([...next]));
    setSeen(next);
  };

  const toggle = () => {
    if (!open) load();
    setOpen((o) => !o);
  };

  const openItem = (n: AppNotification) => {
    const next = new Set(seen).add(n.id);
    localStorage.setItem(SEEN_KEY, JSON.stringify([...next]));
    setSeen(next);
    setOpen(false);
    navigate(n.href);
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={toggle}
        aria-label={unread.length ? `Notifications, ${unread.length} unread` : 'Notifications'}
        aria-expanded={open}
        className="relative rounded-xl p-2.5 text-white/40 transition-colors hover:bg-white/5 hover:text-white/75"
      >
        <Bell size={16} />
        {unread.length > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] font-black text-black">
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[360px] overflow-hidden rounded-2xl border border-white/10 bg-[#111] shadow-2xl shadow-black/60">
          <div className="flex items-center justify-between border-b border-white/7 px-4 py-3">
            <p className="text-[13px] font-extrabold text-white">Notifications</p>
            {unread.length > 0 && (
              <button type="button" onClick={markAllRead} className="text-[12px] font-semibold text-white/45 hover:text-white/80">
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-[380px] overflow-y-auto">
            {items === null ? (
              <div className="space-y-2 p-4" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-xl bg-white/[0.05]" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <CheckCircle2 size={22} className="mx-auto mb-2 text-white/30" />
                <p className="text-[13px] font-bold text-white/70">You're all caught up</p>
                <p className="mt-1 text-[12px] text-white/35">We'll let you know about budgets, bills and unusual charges.</p>
              </div>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => openItem(n)}
                  className="flex w-full gap-3 border-b border-white/5 px-4 py-3 text-left transition-colors last:border-0 hover:bg-white/[0.04]"
                >
                  <span className="mt-0.5 flex-shrink-0">{iconFor(n)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[13px] font-bold text-white/85">{n.title}</span>
                      {!seen.has(n.id) && <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-white" aria-label="Unread" />}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-white/45">{n.message}</span>
                  </span>
                </button>
              ))
            )}
          </div>

          <Link
            to="/settings?tab=notifications"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 border-t border-white/7 px-4 py-2.5 text-[12px] font-semibold text-white/40 hover:bg-white/[0.03] hover:text-white/70"
          >
            <Settings size={13} /> Notification settings
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
