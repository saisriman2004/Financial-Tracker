import React, { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useCategories } from '../../hooks/useCategories';

const schema = z.object({
  type:        z.enum(['INCOME', 'EXPENSE']),
  amount:      z.number().positive({ message: 'Amount must be positive' }),
  category:    z.string().min(1, { message: 'Category is required' }),
  description: z.string().optional(),
  date:        z.string().min(1, { message: 'Date is required' }),
  applyToSimilar: z.boolean().optional(),
});
export type TransactionFormValues = z.infer<typeof schema>;

const fieldCls =
  'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/4 text-white font-medium text-[14px] placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all';

interface Props {
  isOpen:      boolean;
  onClose:     () => void;
  onSubmit:    (data: TransactionFormValues) => Promise<void>;
  initialData?: any;
  isLoading:   boolean;
}

const TransactionForm: React.FC<Props> = ({ isOpen, onClose, onSubmit, initialData, isLoading }) => {
  const { all: categories } = useCategories();
  const { register, handleSubmit, reset, control, formState: { errors } } =
    useForm<TransactionFormValues>({
      resolver: zodResolver(schema),
      defaultValues: { type: 'EXPENSE', amount: undefined, category: '', description: '', date: new Date().toISOString().split('T')[0] },
    });

  useEffect(() => {
    if (initialData) reset({ ...initialData, applyToSimilar: false, date: new Date(initialData.date).toISOString().split('T')[0] });
    else reset({ type: 'EXPENSE', amount: undefined, category: '', description: '', date: new Date().toISOString().split('T')[0] });
  }, [initialData, reset, isOpen]);

  const selectedCategory = useWatch({ control, name: 'category' });
  const categoryChanged = Boolean(initialData) && selectedCategory !== initialData?.category;
  const options = initialData?.category && !categories.includes(initialData.category)
    ? [initialData.category, ...categories]
    : categories;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-default" onClick={onClose} />
      <div className="relative z-[101] w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0e0e0e] border border-white/10 p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-7">
          <h3 className="text-xl font-extrabold text-white">{initialData ? 'Edit Transaction' : 'Add Transaction'}</h3>
          <button type="button" onClick={onClose}
            className="p-2 rounded-xl text-white/30 hover:text-white/70 hover:bg-white/6 transition-all" aria-label="Close">
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Type */}
          <div>
            <label className="block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest">Type</label>
            <select {...register('type')} className={fieldCls + ' [&>option]:bg-[#0e0e0e]'}>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>
          {/* Amount */}
          <div>
            <label className="block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest">Amount</label>
            <input type="number" step="0.01" placeholder="0.00"
              {...register('amount', { valueAsNumber: true })}
              className={`${fieldCls} ${errors.amount ? 'border-red-500/40' : ''}`} />
            {errors.amount && <p className="mt-1.5 text-[12px] text-red-400/70">{errors.amount.message}</p>}
          </div>
          {/* Category */}
          <div>
            <label className="block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest">Category</label>
            <select {...register('category')} className={`${fieldCls} [&>option]:bg-[#0e0e0e] ${errors.category ? 'border-red-500/40' : ''}`}>
              <option value="">Select a category</option>
              {options.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.category && <p className="mt-1.5 text-[12px] text-red-400/70">{errors.category.message}</p>}
            {categoryChanged && initialData?.description && (
              <label className="mt-3 flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/[0.03] p-3 text-[12px] font-medium text-white/55">
                <input type="checkbox" {...register('applyToSimilar')} className="mt-0.5 accent-white" />
                <span>
                  Also re-categorize my other transactions from this merchant.
                  <span className="block text-white/30">Future imports from it will use this category either way.</span>
                </span>
              </label>
            )}
          </div>
          {/* Date */}
          <div>
            <label className="block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest">Date</label>
            <input type="date" {...register('date')}
              className={`${fieldCls} ${errors.date ? 'border-red-500/40' : ''}`} />
            {errors.date && <p className="mt-1.5 text-[12px] text-red-400/70">{errors.date.message}</p>}
          </div>
          {/* Description */}
          <div>
            <label className="block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest">
              Description <span className="normal-case font-normal text-white/20">(optional)</span>
            </label>
            <input type="text" placeholder="e.g. Grocery run, Netflix…" {...register('description')} className={fieldCls} />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-white/10 text-[13px] font-bold text-white/50 hover:text-white/80 hover:bg-white/5 transition-all">
              Cancel
            </button>
            <button type="submit" disabled={isLoading}
              className="flex-1 py-3 rounded-xl btn-primary text-[13px] font-bold">
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Saving…
                </span>
              ) : initialData ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
