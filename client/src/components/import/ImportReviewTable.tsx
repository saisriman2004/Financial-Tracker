import React from 'react';
import { ArrowLeftRight, Copy, Repeat, Sparkles, UserCheck, Tag, Pencil } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import type { PreviewRow } from '../../types/finance';

export const NEW_CATEGORY = '__new__';

interface Props {
  rows: PreviewRow[];
  included: Set<string>;
  categories: string[];
  onToggle: (id: string) => void;
  onToggleAll: (ids: string[], include: boolean) => void;
  onCategoryChange: (row: PreviewRow, category: string) => void;
  onFlipType: (row: PreviewRow) => void;
}

/** Small badge explaining where a category came from. */
export const SourceBadge: React.FC<{ row: PreviewRow }> = ({ row }) => {
  const edited = row.category !== row.suggestedCategory;
  const base = 'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide';
  if (edited) return <span className={`${base} bg-white/12 text-white/80`}><Pencil size={10} /> Edited</span>;
  if (row.categorySource === 'RULE') return <span className={`${base} bg-emerald-400/10 text-emerald-300/90`} title="From your past choices"><UserCheck size={10} /> Learned</span>;
  if (row.categorySource === 'AI') {
    const low = row.confidence < 0.6;
    return (
      <span className={`${base} ${low ? 'bg-amber-400/10 text-amber-300/90' : 'bg-sky-400/10 text-sky-300/90'}`} title={`AI confidence ${(row.confidence * 100).toFixed(0)}%`}>
        <Sparkles size={10} /> AI {(row.confidence * 100).toFixed(0)}%
      </span>
    );
  }
  return <span className={`${base} bg-white/6 text-white/45`} title="Keyword match"><Tag size={10} /> Keyword</span>;
};

const ImportReviewTable: React.FC<Props> = ({ rows, included, categories, onToggle, onToggleAll, onCategoryChange, onFlipType }) => {
  const allIncluded = rows.length > 0 && rows.every((r) => included.has(r.id));

  if (rows.length === 0) {
    return <div className="py-14 text-center text-[13px] text-white/30">No rows match this filter.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-white/8 text-[10px] font-bold uppercase tracking-widest text-white/30">
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                aria-label="Select all rows"
                checked={allIncluded}
                onChange={() => onToggleAll(rows.map((r) => r.id), !allIncluded)}
                className="accent-white"
              />
            </th>
            <th className="px-3 py-3">Date</th>
            <th className="px-3 py-3">Merchant</th>
            <th className="px-3 py-3 text-right">Amount</th>
            <th className="px-3 py-3">Category</th>
            <th className="px-3 py-3">Flags</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const isIncluded = included.has(row.id);
            const options = categories.includes(row.category) ? categories : [row.category, ...categories];
            return (
              <tr key={row.id} className={`border-b border-white/5 transition-colors hover:bg-white/[0.025] ${isIncluded ? '' : 'opacity-40'}`}>
                <td className="px-4 py-3">
                  <input type="checkbox" aria-label={`Include ${row.description}`} checked={isIncluded} onChange={() => onToggle(row.id)} className="accent-white" />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-[12px] font-semibold text-white/50">{row.date}</td>
                <td className="max-w-[280px] px-3 py-3">
                  <p className="truncate text-[13px] font-bold text-white/85">{row.merchant}</p>
                  <p className="truncate text-[11px] text-white/30" title={row.description}>{row.description}</p>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onFlipType(row)}
                    title="Switch between income and expense"
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-extrabold tabular-nums hover:bg-white/6 ${
                      row.type === 'INCOME' ? 'text-emerald-300/90' : 'text-white/85'
                    }`}
                  >
                    {row.type === 'INCOME' ? '+' : '−'}{formatCurrency(row.amount)}
                    <ArrowLeftRight size={11} className="text-white/25" />
                  </button>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Category for ${row.description}`}
                      value={row.category}
                      onChange={(e) => onCategoryChange(row, e.target.value)}
                      className="rounded-lg border border-white/10 bg-white/4 px-2.5 py-1.5 text-[12px] font-semibold text-white/80 focus:border-white/25 focus:outline-none [&>option]:bg-[#0e0e0e]"
                    >
                      {options.map((c) => <option key={c} value={c}>{c}</option>)}
                      <option value={NEW_CATEGORY}>+ New category…</option>
                    </select>
                    <SourceBadge row={row} />
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {row.isRecurring && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-violet-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-violet-300/90">
                        <Repeat size={10} /> Recurring
                      </span>
                    )}
                    {row.duplicate && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-300/90" title="Already in your transactions">
                        <Copy size={10} /> Duplicate
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ImportReviewTable;
