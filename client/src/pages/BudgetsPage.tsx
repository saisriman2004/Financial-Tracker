import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import ProgressBar from '../components/common/ProgressBar';
import { Plus, Edit2, Trash2 } from 'lucide-react';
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budgets</h1>
          <p className="text-gray-500 mt-1">Manage your monthly spending limits.</p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Create Budget
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full rounded-xl border border-gray-100 bg-white py-10 text-center text-gray-500 shadow-sm">
            Loading budgets...
          </div>
        ) : budgets.length === 0 ? (
          <div className="col-span-full py-10 text-center bg-white rounded-xl border border-gray-100">
            <p className="text-gray-500">No budgets set for this month.</p>
          </div>
        ) : (
          budgets.map((budget) => {
            const usage = budget.usagePercentage || 0;
            let colorClass = 'bg-emerald-500';
            if (usage > 80 && usage <= 100) colorClass = 'bg-amber-500';
            if (usage > 100) colorClass = 'bg-rose-500';

            return (
              <div key={budget.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${colorClass}`}></div>
                    <h3 className="font-semibold text-gray-900">{budget.category}</h3>
                  </div>
                  <div className="flex space-x-2">
                    <button type="button" onClick={() => openModal(budget)} className="text-gray-400 hover:text-indigo-600">
                      <Edit2 size={16} />
                    </button>
                    <button type="button" onClick={() => handleDelete(budget.id)} className="text-gray-400 hover:text-rose-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Spent: {formatCurrency(budget.spent || 0)}</span>
                  <span className="font-medium text-gray-900">Limit: {formatCurrency(budget.limitAmount)}</span>
                </div>

                <ProgressBar progress={usage} colorClass={colorClass} />

                <div className="mt-2 text-xs text-right">
                  {usage > 100 ? (
                    <span className="text-rose-600 font-medium">Over budget by {formatCurrency(budget.spent - budget.limitAmount)}</span>
                  ) : (
                    <span className="text-gray-500">{formatCurrency(budget.remaining || 0)} remaining</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal for creating/editing budget */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setIsModalOpen(false)} />
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
            <div className="inline-block px-4 pt-5 pb-4 overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-md sm:w-full sm:p-6">
              <h3 className="text-lg font-medium leading-6 text-gray-900 mb-5">
                {editingBudget ? 'Edit Budget' : 'Create Budget'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm rounded-md border"
                    required
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Monthly Limit Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={limitAmount}
                    onChange={(e) => setLimitAmount(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    required
                  />
                </div>
                <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-emerald-600 text-base font-medium text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetsPage;
