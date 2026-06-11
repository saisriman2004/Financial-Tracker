import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { Edit2, Trash2, ArrowUpRight, ArrowDownRight, CircleDot } from 'lucide-react';

interface Transaction {
  id: string; type: 'INCOME' | 'EXPENSE'; amount: number;
  category: string; description: string; date: string;
}
interface Props {
  transactions: Transaction[];
  onEdit:   (t: Transaction) => void;
  onDelete: (id: string)    => void;
}

const thCls = 'py-4 px-6 text-[11px] font-black text-white/25 uppercase tracking-widest text-left';
const tdCls = 'py-4 px-6';

const TransactionTable: React.FC<Props> = ({ transactions, onEdit, onDelete }) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-20 rounded-2xl border border-white/7 bg-white/[0.02]">
        <CircleDot size={36} className="mx-auto text-white/20 mb-3 animate-soft-pulse" />
        <p className="text-[14px] font-semibold text-white/35">No transactions yet. Add one to get started.</p>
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
            <th className={`${thCls} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/4 text-[13px] font-medium text-white/60">
          {transactions.map(tx => (
            <tr key={tx.id} className="hover:bg-white/[0.025] transition-colors">
              <td className={tdCls + ' text-white/35 text-[12px]'}>{formatDate(tx.date)}</td>
              <td className={tdCls + ' font-semibold text-white/80'}>{tx.description || '—'}</td>
              <td className={tdCls}>
                <span className="px-2.5 py-1 inline-flex text-[11px] font-bold rounded-full border border-white/12 bg-white/5 text-white/50">
                  {tx.category}
                </span>
              </td>
              <td className={tdCls + ' text-right'}>
                <div className="flex items-center justify-end gap-1 font-bold">
                  {tx.type === 'INCOME'
                    ? <ArrowUpRight size={14} className="text-positive" />
                    : <ArrowDownRight size={14} className="text-negative" />}
                  <span className={tx.type === 'INCOME' ? 'text-positive' : 'text-negative'}>
                    {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </div>
              </td>
              <td className={tdCls + ' text-right'}>
                <button type="button" onClick={() => onEdit(tx)}
                  className="text-white/25 hover:text-white/70 mr-4 transition-colors" aria-label="Edit">
                  <Edit2 size={14} />
                </button>
                <button type="button" onClick={() => onDelete(tx.id)}
                  className="text-white/25 hover:text-red-400/70 transition-colors" aria-label="Delete">
                  <Trash2 size={14} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
