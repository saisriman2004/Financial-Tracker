import React from 'react';
import { Repeat, Store } from 'lucide-react';
import type { MonthlyAnalytics } from '../../types/finance';
import { money } from './chartTheme';

export const TopMerchants: React.FC<{ merchants: MonthlyAnalytics['topMerchants'] }> = ({ merchants }) => (
  <div>
    <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-white/80"><Store size={15} className="text-white/35" /> Top merchants</h3>
    {merchants.length === 0 ? (
      <p className="text-[13px] text-white/25">No spending this month.</p>
    ) : (
      <ol className="space-y-1">
        {merchants.map((m, i) => (
          <li key={m.merchant} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
            <span className="w-4 text-[11px] font-bold tabular-nums text-white/25">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white/80">{m.merchant}</p>
              <p className="text-[11px] text-white/30">{m.category} · {m.count} {m.count === 1 ? 'visit' : 'visits'}</p>
            </div>
            <span className="text-[13px] font-extrabold tabular-nums text-white/85">{money(m.amount, 2)}</span>
          </li>
        ))}
      </ol>
    )}
  </div>
);

export const RecurringCharges: React.FC<{ recurring: MonthlyAnalytics['recurring'] }> = ({ recurring }) => (
  <div>
    <div className="mb-3 flex items-baseline justify-between">
      <h3 className="flex items-center gap-2 text-[14px] font-bold text-white/80"><Repeat size={15} className="text-white/35" /> Recurring charges</h3>
      {recurring.items.length > 0 && (
        <span className="text-[12px] font-bold text-white/45">≈ {money(recurring.monthlyTotal, 2)}/mo · {money(recurring.monthlyTotal * 12)}/yr</span>
      )}
    </div>
    {recurring.items.length === 0 ? (
      <p className="text-[13px] text-white/25">No recurring charges detected yet. They appear after a merchant bills you in two different months.</p>
    ) : (
      <ul className="space-y-1">
        {recurring.items.map((r) => (
          <li key={r.merchant} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-white/80">{r.merchant}</p>
              <p className="text-[11px] text-white/30">{r.category} · last {new Date(r.lastDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}</p>
            </div>
            <span className="text-[13px] font-extrabold tabular-nums text-white/85">{money(r.amount, 2)}</span>
          </li>
        ))}
      </ul>
    )}
  </div>
);
