import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import ProgressBar from '../components/common/ProgressBar';
import { Plus, Edit2, Trash2, Target, X, CalendarDays, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';

const SavingsGoalsPage = () => {
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');

  const fetchGoals = async () => {
    try {
      const response = await api.get('/goals');
      setGoals(response.data);
    } catch {
      toast.error('Failed to load savings goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGoals(); }, []);

  const openModal = (goal?: any) => {
    if (goal) {
      setEditingGoal(goal);
      setTitle(goal.title);
      setTargetAmount(goal.targetAmount.toString());
      setCurrentAmount(goal.currentAmount.toString());
      setDeadline(goal.deadline ? new Date(goal.deadline).toISOString().split('T')[0] : '');
    } else {
      setEditingGoal(null);
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      setDeadline('');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetAmount) return toast.error('Title and target amount are required');
    try {
      const payload = {
        title,
        targetAmount: parseFloat(targetAmount),
        currentAmount: parseFloat(currentAmount) || 0,
        deadline: deadline || null,
      };
      if (editingGoal) {
        await api.put(`/goals/${editingGoal.id}`, payload);
        toast.success('Goal updated');
      } else {
        await api.post('/goals', payload);
        toast.success('Goal created');
      }
      fetchGoals();
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error saving goal');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this savings goal?')) {
      try {
        await api.delete(`/goals/${id}`);
        toast.success('Goal deleted');
        fetchGoals();
      } catch {
        toast.error('Failed to delete goal');
      }
    }
  };

  return (
    <div className="scroll-snap-section p-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Savings Goals</h1>
          <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5">
            Track your progress toward the things that matter.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl gradient-btn text-base font-bold text-white shadow-md shadow-indigo-500/10 flex-shrink-0"
        >
          <Plus size={20} />
          New Goal
        </button>
      </div>

      {/* Goals grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-full py-16 text-center glass rounded-3xl border border-gray-200/60 dark:border-white/5">
            <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-base font-bold text-slate-400">Loading goals…</p>
          </div>
        ) : goals.length === 0 ? (
          <div className="col-span-full py-20 text-center glass rounded-3xl border border-gray-200/60 dark:border-white/5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
              <Target size={28} className="text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">No savings goals yet</h3>
            <p className="text-sm text-slate-400 dark:text-slate-500 mb-6">Create your first goal and start building toward it.</p>
            <button
              type="button"
              onClick={() => openModal()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-btn text-sm font-bold text-white"
            >
              <Plus size={16} />
              Create your first goal
            </button>
          </div>
        ) : (
          goals.map((goal) => {
            const percentage = Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100) || 0, 100);
            const isCompleted = percentage >= 100;
            const remaining = goal.targetAmount - goal.currentAmount;

            return (
              <div
                key={goal.id}
                className="glass rounded-3xl p-7 border border-gray-200/60 dark:border-white/5 hover:scale-[1.015] transition-all duration-300 hover:border-indigo-500/20 group"
              >
                {/* Card header */}
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                      isCompleted
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                    }`}>
                      {isCompleted ? <Trophy size={22} /> : <Target size={22} />}
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {goal.title}
                      </h3>
                      {goal.deadline && (
                        <div className="flex items-center gap-1.5 mt-0.5 text-[12px] font-semibold text-slate-400 dark:text-slate-500">
                          <CalendarDays size={12} />
                          <span>Due {formatDate(goal.deadline)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openModal(goal)}
                      className="p-2 rounded-xl text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-indigo-500/8 transition-all"
                      aria-label="Edit goal"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(goal.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/8 transition-all"
                      aria-label="Delete goal"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Amounts */}
                <div className="flex justify-between items-baseline mb-3">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Saved</p>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">
                      {formatCurrency(goal.currentAmount)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Target</p>
                    <p className="text-lg font-extrabold text-slate-500 dark:text-slate-400">
                      {formatCurrency(goal.targetAmount)}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <ProgressBar
                  progress={percentage}
                  colorClass={isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'}
                  heightClass="h-2.5"
                />

                {/* Footer */}
                <div className="mt-4 flex justify-between items-center">
                  <span className={`text-[13px] font-extrabold ${
                    isCompleted ? 'text-emerald-500' : 'text-indigo-500 dark:text-indigo-400'
                  }`}>
                    {percentage}% complete
                  </span>
                  {isCompleted ? (
                    <span className="text-[13px] font-bold text-emerald-500 flex items-center gap-1.5">
                      <Trophy size={14} />
                      Goal reached! 🎉
                    </span>
                  ) : (
                    <span className="text-[13px] font-semibold text-slate-400 dark:text-slate-500">
                      {formatCurrency(remaining)} to go
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ── Modal ──────────────────────────────────────── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <button
            type="button"
            aria-label="Close modal"
            className="absolute inset-0 h-full w-full cursor-default"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative z-[101] w-full max-w-md rounded-3xl bg-white dark:bg-slate-950 border border-gray-200/50 dark:border-white/8 p-8 shadow-2xl shadow-black/50 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-7">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {editingGoal ? 'Edit Goal' : 'Create Savings Goal'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-white/8 transition-all"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                  Goal Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. New Car, Vacation, Emergency Fund"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                  Target Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                  Already Saved
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all"
                />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wide">
                  Target Deadline <span className="text-slate-400 normal-case font-semibold">(optional)</span>
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-slate-800 dark:text-slate-100 font-semibold text-[14px] focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 transition-all"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-transparent text-[14px] font-bold text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl gradient-btn text-[14px] font-bold text-white"
                >
                  {editingGoal ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavingsGoalsPage;
