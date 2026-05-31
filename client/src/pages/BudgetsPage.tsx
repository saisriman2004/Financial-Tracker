import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import ProgressBar from '../components/common/ProgressBar';
import { Plus, Edit2, Trash2, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Food', 'Transport', 'Entertainment', 'Shopping', 'Health', 'Travel', 'Other'
];

const BudgetsPage = () => {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any>(null);
  
  // Form state
  const [category, setCategory] = useState('');
  const [limitAmount, setLimitAmount] = useState('');

  const fetchBudgets = async () => {
    try {
      const response = await api.get('/budgets/progress');
      setBudgets(response.data);
    } catch (error) {
      toast.error('Failed to load budgets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const openModal = (budget?: any) => {
    if (budget) {
      setEditingBudget(budget);
      setCategory(budget.category);
      setLimitAmount(budget.limitAmount.toString());
    } else {
      setEditingBudget(null);
      setCategory('');
      setLimitAmount('');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !limitAmount) return toast.error('All fields are required');

    try {
      const date = new Date();
      const payload = {
        category,
        limitAmount: parseFloat(limitAmount),
        month: date.getMonth() + 1,
        year: date.getFullYear(),
      };

      if (editingBudget) {
        await api.put(`/budgets/${editingBudget.id}`, payload);
        toast.success('Budget updated');
      } else {
        await api.post('/budgets', payload);
        toast.success('Budget added');
      }
      fetchBudgets();
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error saving budget');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await api.delete(`/budgets/${id}`);
        toast.success('Budget deleted');
        fetchBudgets();
      } catch (error) {
        toast.error('Failed to delete budget');
      }
    }
  };

  return (
    <div className="scroll-snap-section p-8 space-y-8 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Budgets</h1>
          <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5">Manage your monthly spending limits.</p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center justify-center px-5 py-3 rounded-xl gradient-btn text-base font-bold text-white shadow-md shadow-indigo-500/10"
        >
          <Plus size={22} className="mr-2" />
          Create Budget
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full rounded-2xl border border-gray-200/50 dark:border-white/5 bg-white/40 dark:bg-white/5 p-12 text-center text-slate-500 font-bold text-lg shadow-sm">
            Loading budgets...
          </div>
        ) : budgets.length === 0 ? (
          <div className="col-span-full py-16 text-center glass rounded-3xl border border-gray-200/60 dark:border-white/5">
            <ShieldAlert size={48} className="mx-auto text-indigo-500/60 mb-4 animate-pulse" />
            <p className="text-lg font-bold text-slate-500 dark:text-slate-400">No budgets set for this month.</p>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Get started by creating a monthly spending limit.</p>
          </div>
        ) : (
          budgets.map((budget) => {
            const usage = budget.usagePercentage || 0;
            let colorClass = 'bg-indigo-500';
            if (usage > 80 && usage <= 100) colorClass = 'bg-amber-500';
            if (usage > 100) colorClass = 'bg-rose-500';

            return (
              <div key={budget.id} className="glass rounded-3xl p-6 border border-gray-200/60 dark:border-white/5 hover:scale-[1.02] transition-transform duration-300">
                <div className="flex justify-between items-start mb-5">
                  <div className="flex items-center">
                    <div className={`w-3.5 h-3.5 rounded-full mr-2.5 ${colorClass}`}></div>
                    <h3 className="text-lg font-extrabold text-slate-800 dark:text-white">{budget.category}</h3>
                  </div>
                  <div className="flex space-x-3">
                    <button type="button" onClick={() => openModal(budget)} className="text-slate-400 hover:text-indigo-600 transition-colors">
                      <Edit2 size={18} />
                    </button>
                    <button type="button" onClick={() => handleDelete(budget.id)} className="text-slate-400 hover:text-rose-600 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex justify-between text-base font-bold text-slate-500 dark:text-slate-400 mb-3">
                  <span>Spent: <span className="text-slate-800 dark:text-slate-200">{formatCurrency(budget.spent || 0)}</span></span>
                  <span>Limit: <span className="text-slate-800 dark:text-slate-200">{formatCurrency(budget.limitAmount)}</span></span>
                </div>

                <ProgressBar progress={usage} colorClass={colorClass} />

                <div className="mt-3 text-sm text-right font-extrabold">
                  {usage > 100 ? (
                    <span className="text-rose-500">Over budget by {formatCurrency(budget.spent - budget.limitAmount)}</span>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">{formatCurrency(budget.remaining || 0)} remaining</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal for creating/editing budget */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <button
            type="button"
            aria-label="Close modal"
            className="absolute inset-0 h-full w-full cursor-default"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative z-[101] max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white dark:bg-slate-950 p-8 text-left shadow-2xl border border-gray-200/50 dark:border-white/5">
              <h3 className="text-xl font-extrabold leading-6 text-slate-900 dark:text-white mb-6">
                {editingBudget ? 'Edit Budget' : 'Create Budget'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 dark:border-gray-800 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 rounded-xl border bg-white dark:bg-black text-slate-800 dark:text-slate-100 font-semibold"
                    required
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Monthly Limit Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={limitAmount}
                    onChange={(e) => setLimitAmount(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 dark:border-gray-800 bg-white dark:bg-black text-slate-800 dark:text-slate-100 font-semibold rounded-xl shadow-sm py-2.5 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                <div className="mt-6 sm:flex sm:flex-row-reverse gap-3">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-xl border border-transparent shadow-md px-5 py-3 bg-indigo-600 text-base font-bold text-white hover:bg-indigo-700 focus:outline-none sm:w-auto"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-xl border border-gray-300 dark:border-gray-800 shadow-sm px-5 py-3 bg-white dark:bg-black text-base font-bold text-slate-700 dark:text-slate-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>
              </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetsPage;
