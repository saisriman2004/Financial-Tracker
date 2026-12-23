import React from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import type { CategoryStat } from '../../types/finance';
import { money, REFERENCE, SPENDING } from './chartTheme';

interface Props {
  categories: CategoryStat[];
  selected: string | null;
  onSelect: (category: string) => void;
}

/**
 * Magnitude by category as horizontal bars (one hue). A thin tick marks last
 * month's amount so the comparison is visible without a second color.
 * Each row is a button: click to drill into that category's transactions.
 */
const CategoryBreakdown: React.FC<Props> = ({ categories, selected, onSelect }) => {
  const max = Math.max(1, ...categories.map((c) => Math.max(c.amount, c.previousAmount)));

  if (categories.length === 0) {
    return <div className="flex h-48 items-center justify-center text-[13px] text-white/25">No spending recorded this month.</div>;
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-[11px] font-semibold text-white/40">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SPENDING }} /> This month</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-0.5" style={{ background: REFERENCE }} /> Last month</span>
      </div>
      <ul className="space-y-1">
        {categories.map((c) => {
          const change = c.changeVsPrevious;
          const isSelected = selected === c.category;
          return (
            <li key={c.category}>
              <button
                type="button"
                onClick={() => onSelect(c.category)}
                title={`${c.category}: ${money(c.amount, 2)} this month · ${money(c.previousAmount, 2)} last month · ${money(c.average3, 2)} 3-month average`}
                className={`group grid w-full grid-cols-[110px_1fr_auto] items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors ${
                  isSelected ? 'bg-white/8' : 'hover:bg-white/[0.04]'
                }`}
              >
                <span className="truncate text-[12px] font-bold text-white/75">{c.category}</span>
                <span className="relative h-3 rounded-r bg-white/[0.03]">
                  <span
                    className="absolute inset-y-0 left-0 rounded-r-[4px]"
                    style={{ width: `${(c.amount / max) * 100}%`, background: SPENDING, opacity: isSelected ? 1 : 0.85 }}
                  />
                  {c.previousAmount > 0 && (
                    <span
                      aria-hidden
                      className="absolute -inset-y-1 w-0.5 rounded"
                      style={{ left: `calc(${(c.previousAmount / max) * 100}% - 1px)`, background: REFERENCE }}
                    />
                  )}
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-20 text-right text-[12px] font-extrabold tabular-nums text-white/85">{money(c.amount)}</span>
                  <span className={`flex w-14 items-center justify-end gap-0.5 text-[11px] font-bold tabular-nums ${
                    change === null || Math.round(change) === 0 ? 'text-white/25' : change > 0 ? 'text-amber-300/80' : 'text-emerald-300/80'
                  }`}>
                    {change === null ? 'new' : Math.round(change) === 0 ? 'same' : (
                      <>
                        {change > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {Math.abs(change).toFixed(0)}%
                      </>
                    )}
                  </span>
                  <ChevronRight size={13} className="text-white/15 group-hover:text-white/45" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default CategoryBreakdown;
