import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { financeApi } from '../../services/financeApi';
import type { Transaction } from '../../types/finance';
import { money, monthLabel } from './chartTheme';

interface Props {
  month: string;
  category: string | null;
  onClose: () => void;
}

/** Slide-over listing the transactions behind a category for the month. */
const CategoryDrawer: React.FC<Props> = ({ month, category, onClose }) => {
  const [result, setResult] = useState<{ key: string; txns: Transaction[] } | null>(null);
  const key = `${month}|${category}`;

  useEffect(() => {
    if (!category) return;
    let active = true;
    financeApi
      .drilldown(month, category)
      .then((txns) => { if (active) setResult({ key: `${month}|${category}`, txns }); })
      .catch(() => { if (active) setResult({ key: `${month}|${category}`, txns: [] }); });
    return () => { active = false; };
  }, [month, category]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!category) return null;
  const loading = result?.key !== key;
  const txns = loading ? [] : result.txns;
  const total = txns.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <aside role="dialog" aria-label={`${category} transactions`} className="relative z-[91] flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0c0c0c]">
        <div className="flex items-start justify-between border-b border-white/8 p-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/30">{monthLabel(month)}</p>
            <h2 className="mt-1 text-xl font-extrabold text-white">{category}</h2>
            {!loading && <p className="mt-1 text-[13px] text-white/40">{txns.length} transactions · {money(total, 2)}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-white/35 hover:bg-white/6 hover:text-white/70">
            <X size={17} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 no-scrollbar">
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="animate-spin text-white/35" /></div>
          ) : txns.length === 0 ? (
            <p className="py-16 text-center text-[13px] text-white/30">No transactions.</p>
          ) : (
            <ul className="space-y-0.5">
              {txns.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-white/[0.03]">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-white/80">{t.merchant || t.description || 'Unknown'}</p>
                    <p className="text-[11px] text-white/30">
                      {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}
                      {t.merchant && t.description ? ` · ${t.description}` : ''}
                    </p>
                  </div>
                  <span className={`text-[13px] font-extrabold tabular-nums ${t.type === 'INCOME' ? 'text-emerald-300/90' : 'text-white/85'}`}>
                    {t.type === 'INCOME' ? '+' : ''}{money(t.amount, 2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="border-t border-white/8 px-6 py-3 text-[11px] text-white/30">
          Wrong category? Edit it on the Transactions page and similar purchases will follow.
        </p>
      </aside>
    </div>
  );
};

export default CategoryDrawer;
