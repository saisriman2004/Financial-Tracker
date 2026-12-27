import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import TransactionTable from '../components/transactions/TransactionTable';
import TransactionForm, { TransactionFormValues } from '../components/transactions/TransactionForm';
import { useCategories } from '../hooks/useCategories';
import { formatCurrency } from '../utils/formatCurrency';
import type { Transaction } from '../types/finance';

type Page = {
  items: Transaction[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  totals: { income: number; expenses: number };
};

const PAGE_SIZE = 25;
const FILTER_KEYS = ['search', 'type', 'category', 'from', 'to', 'sort'] as const;
const SORTS = [
  { value: 'date_desc', label: 'Newest first' },
  { value: 'date_asc', label: 'Oldest first' },
  { value: 'amount_desc', label: 'Largest amount' },
  { value: 'amount_asc', label: 'Smallest amount' },
];

const controlCls =
  'h-10 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[13px] font-medium text-white/80 outline-none transition-colors focus:border-white/25 [color-scheme:dark]';

const TransactionsPage = () => {
  const [params, setParams] = useSearchParams();
  const { all: categories } = useCategories();
  const [data, setData] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [searchText, setSearchText] = useState(params.get('search') ?? '');
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const page = Math.max(1, Number(params.get('page')) || 1);
  const query = params.toString();
  const hasFilters = FILTER_KEYS.some((key) => key !== 'sort' && params.get(key));

  const setFilter = useCallback(
    (key: string, value: string) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          if (key !== 'page') next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  // Debounce typing into the search box.
  useEffect(() => {
    const current = params.get('search') ?? '';
    if (searchText.trim() === current) return;
    const timer = setTimeout(() => setFilter('search', searchText.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchText, params, setFilter]);

  useEffect(() => {
    let active = true;
    const request = new URLSearchParams(query);
    request.set('page', String(page));
    request.set('pageSize', String(PAGE_SIZE));
    api
      .get<Page>(`/transactions?${request.toString()}`)
      .then(({ data: result }) => {
        if (!active) return;
        setData(result);
        // Deleting the last row of the last page: step back a page.
        if (result.items.length === 0 && result.page > 1) setFilter('page', String(result.totalPages));
      })
      .catch(() => active && toast.error('Failed to load transactions'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [query, page, reloadKey, setFilter]);

  // "Add a transaction" from search opens the form directly.
  const wantsNew = params.get('new') === '1';
  useEffect(() => {
    if (!wantsNew) return;
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('new');
        return next;
      },
      { replace: true },
    );
  }, [wantsNew, setParams]);
  const [isModalOpen, setIsModalOpen] = useState(wantsNew);

  const reload = () => setReloadKey((k) => k + 1);

  const clearFilters = () => {
    setSearchText('');
    setParams(new URLSearchParams(), { replace: true });
  };

  const openModal = (transaction?: Transaction) => {
    setEditing(transaction ?? null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (values: TransactionFormValues) => {
    setIsSubmitting(true);
    try {
      if (editing) {
        const response = await api.put(`/transactions/${editing.id}`, values);
        const similar = response.data?.similarUpdated ?? 0;
        toast.success(similar > 0 ? `Transaction updated · ${similar} similar re-categorized` : 'Transaction updated');
      } else {
        await api.post('/transactions', values);
        toast.success('Transaction added');
      }
      reload();
      closeModal();
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this transaction? This cannot be undone.')) return;
    try {
      await api.delete(`/transactions/${id}`);
      toast.success('Transaction deleted');
      reload();
    } catch {
      toast.error('Failed to delete transaction');
    }
  };

  const range = useMemo(() => {
    if (!data || data.total === 0) return '';
    const start = (data.page - 1) * data.pageSize + 1;
    return `${start}–${Math.min(start + data.items.length - 1, data.total)} of ${data.total.toLocaleString()}`;
  }, [data]);

  return (
    <div className="space-y-6 p-8">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Transactions</h1>
          <p className="mt-1.5 text-[14px] font-medium text-white/35">Search, filter and edit everything you've spent and earned.</p>
        </div>
        <button type="button" onClick={() => openModal()} className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[13px] font-bold">
          <Plus size={16} /> Add transaction
        </button>
      </div>

      {/* Summary of everything matching the filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: hasFilters ? 'Matching' : 'Transactions', value: data ? data.total.toLocaleString() : '—' },
          { label: 'Income', value: data ? formatCurrency(data.totals.income) : '—', tone: 'text-positive' },
          { label: 'Spending', value: data ? formatCurrency(data.totals.expenses) : '—', tone: 'text-negative' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-white/7 bg-white/[0.025] px-5 py-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/30">{card.label}</p>
            <p className={`mt-1.5 text-xl font-extrabold tabular-nums ${card.tone ?? 'text-white'}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className={`${controlCls} flex min-w-[220px] flex-1 items-center gap-2`}>
          <Search size={14} className="text-white/30" />
          <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search description, merchant or category"
            aria-label="Search transactions"
            className="w-full bg-transparent text-[13px] text-white/80 outline-none placeholder:text-white/25"
          />
        </div>
        <div className="flex h-10 rounded-xl border border-white/10 bg-white/[0.04] p-1" role="group" aria-label="Type">
          {[
            { value: '', label: 'All' },
            { value: 'EXPENSE', label: 'Spending' },
            { value: 'INCOME', label: 'Income' },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => setFilter('type', option.value)}
              aria-pressed={(params.get('type') ?? '') === option.value}
              className={`rounded-lg px-3 text-[12px] font-bold transition-colors ${
                (params.get('type') ?? '') === option.value ? 'bg-white/12 text-white' : 'text-white/40 hover:text-white/70'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <select aria-label="Category" value={params.get('category') ?? ''} onChange={(e) => setFilter('category', e.target.value)} className={controlCls}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input type="date" aria-label="From date" value={params.get('from') ?? ''} onChange={(e) => setFilter('from', e.target.value)} className={controlCls} />
        <span className="text-[12px] text-white/25">to</span>
        <input type="date" aria-label="To date" value={params.get('to') ?? ''} onChange={(e) => setFilter('to', e.target.value)} className={controlCls} />
        <select aria-label="Sort" value={params.get('sort') ?? 'date_desc'} onChange={(e) => setFilter('sort', e.target.value === 'date_desc' ? '' : e.target.value)} className={controlCls}>
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[12px] font-bold text-white/45 hover:bg-white/5 hover:text-white/80">
            <X size={14} /> Clear
          </button>
        )}
      </div>

      <TransactionTable
        transactions={data?.items ?? []}
        loading={loading && !data}
        emptyMessage={hasFilters ? 'No transactions match these filters.' : undefined}
        onClearFilters={hasFilters ? clearFilters : undefined}
        onAdd={() => openModal()}
        onEdit={openModal}
        onDelete={handleDelete}
      />

      {data && data.total > 0 && (
        <div className="flex items-center justify-between text-[12px] font-semibold text-white/40">
          <span>Showing {range}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={data.page <= 1}
              onClick={() => setFilter('page', String(data.page - 1))}
              className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-2 disabled:opacity-30"
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <span className="tabular-nums">
              Page {data.page} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={data.page >= data.totalPages}
              onClick={() => setFilter('page', String(data.page + 1))}
              className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-2 disabled:opacity-30"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      <TransactionForm isOpen={isModalOpen} onClose={closeModal} onSubmit={handleSubmit} initialData={editing} isLoading={isSubmitting} />
    </div>
  );
};

export default TransactionsPage;
