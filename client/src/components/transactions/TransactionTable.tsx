import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { Edit2, Trash2, ArrowUpRight, ArrowDownRight, CircleDot } from 'lucide-react';

interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  description: string;
  date: string;
}

interface TransactionTableProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

const TransactionTable: React.FC<TransactionTableProps> = ({ transactions, onEdit, onDelete }) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-16 glass rounded-3xl border border-gray-200/60 dark:border-white/5">
        <CircleDot size={44} className="mx-auto text-indigo-500/50 mb-3 animate-pulse" />
        <p className="text-lg font-bold text-slate-500 dark:text-slate-400">No transactions found. Add one to get started!</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto glass rounded-3xl border border-gray-200/60 dark:border-white/5">
      <table className="min-w-full divide-y divide-gray-200/40 dark:divide-white/5 text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-150/30 dark:border-white/5 text-[13px] font-extrabold text-slate-400 dark:text-slate-500 tracking-wider uppercase bg-gray-50/20 dark:bg-white/2">
            <th className="py-5 px-8">Date</th>
            <th className="py-5 px-8">Description</th>
            <th className="py-5 px-8">Category</th>
            <th className="py-5 px-8 text-right">Amount</th>
            <th className="py-5 px-8 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-150/30 dark:divide-white/5 text-[15px] font-semibold text-slate-700 dark:text-slate-300 bg-transparent">
          {transactions.map((transaction) => (
            <tr key={transaction.id} className="hover:bg-gray-50/30 dark:hover:bg-white/2 transition-colors">
              <td className="py-5 px-8 text-slate-400 dark:text-slate-500">
                {formatDate(transaction.date)}
              </td>
              <td className="py-5 px-8 font-black text-slate-900 dark:text-white">
                {transaction.description || '-'}
              </td>
              <td className="py-5 px-8">
                <span className="px-3 py-1.5 inline-flex text-xs leading-5 font-bold rounded-full bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 border border-indigo-500/15">
                  {transaction.category}
                </span>
              </td>
              <td className="py-5 px-8 text-right font-black">
                <div className="flex items-center justify-end">
                  {transaction.type === 'INCOME' ? (
                    <ArrowUpRight size={18} className="text-indigo-500 mr-1" />
                  ) : (
                    <ArrowDownRight size={18} className="text-rose-500 mr-1" />
                  )}
                  <span className={transaction.type === 'INCOME' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'}>
                    {transaction.type === 'INCOME' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </span>
                </div>
              </td>
              <td className="py-5 px-8 text-right font-bold whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onEdit(transaction)}
                  className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 mr-4 transition-colors"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(transaction.id)}
                  className="text-rose-600 hover:text-rose-900 dark:hover:text-rose-400 transition-colors"
                >
                  <Trash2 size={16} />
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
