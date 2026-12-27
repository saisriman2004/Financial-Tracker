import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Edit2, Plus, Receipt, Repeat, Trash2, Upload } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

export interface TableTransaction {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  description: string | null;
  merchant?: string | null;
  date: string;
  source?: string;
  isRecurring?: boolean;
}

interface Props<T extends TableTransaction> {
  transactions: T[];
  loading?: boolean;
  /** Shown instead of the "no transactions yet" message, e.g. when filters match nothing. */
  emptyMessage?: string;
  onClearFilters?: () => void;
  onAdd?: () => void;
  onEdit: (t: T) => void;
  onDelete: (id: string) => void;
}

const thCls = 'py-3.5 px-6 text-[11px] font-black text-white/25 uppercase tracking-widest text-left';
const tdCls = 'py-3.5 px-6';

const SkeletonRows = () => (
  <>
    {Array.from({ length: 8 }).map((_, i) => (
      <tr key={i} aria-hidden>
        {[16, 40, 20, 18, 10].map((w, j) => (
          <td key={j} className={tdCls}>
            <div className="h-3.5 animate-pulse rounded bg-white/[0.06]" style={{ width: `${w * 4}px` }} />
          </td>
        ))}
      </tr>
    ))}
  </>
);

const TransactionTable = <T extends TableTransaction>({
  transactions,
  loading,
  emptyMessage,
  onClearFilters,
  onAdd,
  onEdit,
  onDelete,
}: Props<T>): React.ReactElement => {
  if (!loading && transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-white/7 bg-white/[0.02] px-6 py-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
          <Receipt size={20} className="text-white/40" />
        </div>
        <p className="text-[15px] font-bold text-white/75">{emptyMessage ?? 'No transactions yet'}</p>
        <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-white/35">
          {emptyMessage
            ? 'Try a different search or widen the date range.'
            : 'Add one by hand, or import a bank statement to bring in months of history at once.'}
        </p>
        <div className="mt-5 flex justify-center gap-2.5">
          {onClearFilters ? (
            <button type="button" onClick={onClearFilters} className="btn-secondary rounded-xl px-4 py-2.5 text-[13px] font-bold">
              Clear filters
            </button>
          ) : (
            <>
              {onAdd && (
                <button type="button" onClick={onAdd} className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-bold">
                  <Plus size={14} /> Add transaction
                </button>
              )}
              <Link to="/import" className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-bold">
                <Upload size={14} /> Import statement
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/7 bg-white/[0.02]">
      <table className="min-w-full border-collapse">
        <thead>
          <tr className="border-b border-white/6">
            <th className={thCls}>Date</th>
            <th className={thCls}>Description</th>
            <th className={thCls}>Category</th>
            <th className={`${thCls} text-right`}>Amount</th>
            <th className={`${thCls} text-right`}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/4 text-[13px] font-medium text-white/60">
          {loading ? (
            <SkeletonRows />
          ) : (
            transactions.map((tx) => {
              const title = tx.merchant || tx.description || '—';
              const subtitle = tx.merchant && tx.description && tx.description !== tx.merchant ? tx.description : null;
              return (
                <tr key={tx.id} className="group transition-colors hover:bg-white/[0.025]">
                  <td className={`${tdCls} whitespace-nowrap text-[12px] text-white/35`}>{formatDate(tx.date)}</td>
                  <td className={tdCls}>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white/85">{title}</span>
                      {tx.isRecurring && (
                        <span title="Recurring" className="inline-flex items-center gap-1 rounded-md bg-white/6 px-1.5 py-0.5 text-[10px] font-bold text-white/45">
                          <Repeat size={10} /> Recurring
                        </span>
                      )}
                      {tx.source === 'IMPORT' && (
                        <span title="Imported from a statement" className="rounded-md bg-white/6 px-1.5 py-0.5 text-[10px] font-bold text-white/35">
                          Imported
                        </span>
                      )}
                    </div>
                    {subtitle && <p className="mt-0.5 max-w-md truncate text-[11px] text-white/30">{subtitle}</p>}
                  </td>
                  <td className={tdCls}>
                    <span className="inline-flex rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-white/50">
                      {tx.category}
                    </span>
                  </td>
                  <td className={`${tdCls} text-right`}>
                    <div className="flex items-center justify-end gap-1 font-bold tabular-nums">
                      {tx.type === 'INCOME' ? (
                        <ArrowUpRight size={14} className="text-positive" />
                      ) : (
                        <ArrowDownRight size={14} className="text-negative" />
                      )}
                      <span className={tx.type === 'INCOME' ? 'text-positive' : 'text-negative'}>
                        {tx.type === 'INCOME' ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </span>
                    </div>
                  </td>
                  <td className={`${tdCls} whitespace-nowrap text-right`}>
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      className="mr-3 rounded-lg p-1.5 text-white/25 transition-colors hover:bg-white/5 hover:text-white/75"
                      aria-label={`Edit ${title}`}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(tx.id)}
                      className="rounded-lg p-1.5 text-white/25 transition-colors hover:bg-red-400/10 hover:text-red-300"
                      aria-label={`Delete ${title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
