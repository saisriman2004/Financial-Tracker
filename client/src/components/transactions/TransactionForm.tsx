import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';

const transactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive({ message: 'Amount must be positive' }),
  category: z.string().min(1, { message: 'Category is required' }),
  description: z.string().optional(),
  date: z.string().min(1, { message: 'Date is required' }),
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TransactionFormValues) => Promise<void>;
  initialData?: any;
  isLoading: boolean;
}

const CATEGORIES = [
  'Salary', 'Freelance', 'Gift', 'Food', 'Transport', 'School',
  'Entertainment', 'Shopping', 'Rent', 'Subscriptions', 'Health', 'Travel', 'Other',
];

const fieldClass =
  'w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/60 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all';

const TransactionForm: React.FC<TransactionFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: 'EXPENSE',
      amount: undefined,
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({ ...initialData, date: new Date(initialData.date).toISOString().split('T')[0] });
    } else {
      reset({
        type: 'EXPENSE',
        amount: undefined,
        category: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
    }
  }, [initialData, reset, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      {/* Backdrop close */}
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={onClose}
      />

      {/* Modal panel */}
      <div className="relative z-[101] w-full max-w-md overflow-y-auto max-h-[90vh] rounded-3xl bg-white dark:bg-slate-950 border border-gray-200/50 dark:border-white/8 p-8 shadow-2xl shadow-black/50">

        {/* Header */}
        <div className="flex items-center justify-between mb-7">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {initialData ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-white/8 transition-all"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Type */}
          <div>
            <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
              Type
            </label>
            <select {...register('type')} className={fieldClass}>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
              Amount
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register('amount', { valueAsNumber: true })}
              className={`${fieldClass} ${errors.amount ? 'border-rose-500/60' : ''}`}
            />
            {errors.amount && (
              <p className="mt-1.5 text-[12px] font-semibold text-rose-500">{errors.amount.message}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
              Category
            </label>
            <select
              {...register('category')}
              className={`${fieldClass} ${errors.category ? 'border-rose-500/60' : ''}`}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1.5 text-[12px] font-semibold text-rose-500">{errors.category.message}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
              Date
            </label>
            <input
              type="date"
              {...register('date')}
              className={`${fieldClass} ${errors.date ? 'border-rose-500/60' : ''}`}
            />
            {errors.date && (
              <p className="mt-1.5 text-[12px] font-semibold text-rose-500">{errors.date.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
              Description <span className="text-slate-400 normal-case font-semibold">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Grocery run, Netflix subscription…"
              {...register('description')}
              className={fieldClass}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-transparent text-[14px] font-bold text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-3 rounded-xl gradient-btn text-[14px] font-bold text-white disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving…
                </span>
              ) : (
                initialData ? 'Update' : 'Add Transaction'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
