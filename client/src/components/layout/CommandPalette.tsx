import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, CornerDownLeft, Plus, Receipt, Search, Upload } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { navLinks, settingsLink } from './navLinks';

type Result = {
  id: string;
  group: 'Pages' | 'Actions' | 'Transactions';
  label: string;
  hint?: string;
  icon: React.ReactNode;
  to: string;
};

type TxnHit = { id: string; type: 'INCOME' | 'EXPENSE'; amount: number; category: string; description: string | null; merchant: string | null; date: string };

const ACTIONS: Result[] = [
  { id: 'a-add', group: 'Actions', label: 'Add a transaction', icon: <Plus size={16} />, to: '/transactions?new=1' },
  { id: 'a-import', group: 'Actions', label: 'Import a bank statement', icon: <Upload size={16} />, to: '/import' },
  { id: 'a-ask', group: 'Actions', label: 'Ask Money Copilot', icon: <Bot size={16} />, to: '/money-copilot' },
];

const matches = (text: string, query: string) => text.toLowerCase().includes(query.toLowerCase());

/** Cmd/Ctrl+K search across pages, actions and transactions. Mount it only while open. */
const CommandPalette = ({ onClose }: { onClose: () => void }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [txns, setTxns] = useState<TxnHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [active, setActive] = useState(0);

  // Search transactions on the server, debounced.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setSearching(true);
      api
        .get(`/transactions?page=1&pageSize=6&search=${encodeURIComponent(q)}`)
        .then(({ data }) => !cancelled && setTxns(data.items ?? []))
        .catch(() => !cancelled && setTxns([]))
        .finally(() => !cancelled && setSearching(false));
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const results = useMemo<Result[]>(() => {
    const q = query.trim();
    const visibleTxns = q.length >= 2 ? txns : [];
    const pages = [...navLinks, settingsLink]
      .filter((l) => !q || matches(`${l.name} ${l.keywords ?? ''}`, q))
      .map<Result>((l) => ({ id: `p-${l.path}`, group: 'Pages', label: l.name, icon: l.icon, to: l.path }));
    const actions = ACTIONS.filter((a) => !q || matches(a.label, q));
    const hits = visibleTxns.map<Result>((t) => ({
      id: `t-${t.id}`,
      group: 'Transactions',
      label: t.merchant || t.description || t.category,
      hint: `${formatDate(t.date)} · ${t.category} · ${t.type === 'INCOME' ? '+' : '-'}${formatCurrency(t.amount)}`,
      icon: <Receipt size={16} />,
      to: `/transactions?search=${encodeURIComponent(t.merchant || t.description || q)}`,
    }));
    const seeAll: Result[] =
      q.length >= 2
        ? [{ id: 'see-all', group: 'Transactions', label: `Search all transactions for “${q}”`, icon: <Search size={16} />, to: `/transactions?search=${encodeURIComponent(q)}` }]
        : [];
    return [...(q ? [] : actions), ...pages, ...(q ? actions : []), ...hits, ...seeAll];
  }, [query, txns]);

  const go = (r: Result | undefined) => {
    if (!r) return;
    onClose();
    navigate(r.to);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  let lastGroup = '';

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#111] shadow-2xl shadow-black/70"
      >
        <div className="flex items-center gap-3 border-b border-white/8 px-4">
          <Search size={16} className="text-white/35" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search pages, actions and transactions…"
            aria-label="Search"
            aria-activedescendant={results[active]?.id}
            className="h-14 w-full bg-transparent text-[15px] text-white outline-none placeholder:text-white/30"
          />
          <kbd className="rounded-md border border-white/10 px-1.5 py-0.5 text-[10px] font-bold text-white/35">ESC</kbd>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2" role="listbox">
          {results.length === 0 && !searching && (
            <p className="px-3 py-8 text-center text-[13px] text-white/35">No results for “{query}”.</p>
          )}
          {results.map((r, i) => {
            const header = r.group !== lastGroup ? r.group : null;
            lastGroup = r.group;
            return (
              <div key={r.id}>
                {header && <p className="px-3 pb-1 pt-3 text-[10px] font-black uppercase tracking-widest text-white/25">{header}</p>}
                <button
                  id={r.id}
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${i === active ? 'bg-white/8' : ''}`}
                >
                  <span className="flex-shrink-0 text-white/45">{r.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-white/85">{r.label}</span>
                    {r.hint && <span className="block truncate text-[11px] text-white/35">{r.hint}</span>}
                  </span>
                  {i === active ? <CornerDownLeft size={13} className="text-white/35" /> : <ArrowRight size={13} className="text-white/10" />}
                </button>
              </div>
            );
          })}
          {searching && <p className="px-3 py-2 text-[12px] text-white/30">Searching transactions…</p>}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
