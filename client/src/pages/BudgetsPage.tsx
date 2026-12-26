import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import ProgressBar from '../components/common/ProgressBar';
import { Plus, Edit2, Trash2, ShieldAlert, X } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['Food','Transport','Entertainment','Shopping','Health','Travel','Other'];

const fieldCls = 'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/4 text-white font-medium text-[14px] placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all [&>option]:bg-[#0e0e0e]';
const labelCls = 'block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest';

const BudgetsPage = () => {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen,  setIsOpen]  = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [category, setCategory]     = useState('');
  const [limitAmount, setLimitAmount] = useState('');

  const fetchBudgets = async () => {
    try { const r = await api.get('/budgets/progress'); setBudgets(r.data); }
    catch { toast.error('Failed to load budgets'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchBudgets(); }, []);

  const openModal = (b?: any) => {
    if (b) { setEditing(b); setCategory(b.category); setLimitAmount(b.limitAmount.toString()); }
    else   { setEditing(null); setCategory(''); setLimitAmount(''); }
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !limitAmount) return toast.error('All fields are required');
    try {
      const d = new Date();
      const limit = parseFloat(limitAmount);
      // Editing keeps the budget in its own month; new budgets are for this month.
      if (editing) { await api.put(`/budgets/${editing.id}`, { category, limitAmount: limit }); toast.success('Budget updated'); }
      else         { await api.post('/budgets', { category, limitAmount: limit, month: d.getMonth() + 1, year: d.getFullYear() }); toast.success('Budget added'); }
      fetchBudgets(); setIsOpen(false);
    } catch (err: any) { toast.error(err.response?.data?.message || 'Error saving budget'); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this budget?')) return;
    try { await api.delete(`/budgets/${id}`); toast.success('Budget deleted'); fetchBudgets(); }
    catch { toast.error('Failed to delete budget'); }
  };

  return (
    <div className="p-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Budgets</h1>
          <p className="text-[14px] font-medium text-white/35 mt-1.5">Manage your monthly spending limits.</p>
        </div>
        <button type="button" onClick={() => openModal()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-[13px] font-bold flex-shrink-0">
          <Plus size={16} /> Create Budget
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full py-16 text-center">
            <div className="w-10 h-10 border-2 border-white/15 border-t-white/60 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-[13px] text-white/30">Loading budgets…</p>
          </div>
        ) : budgets.length === 0 ? (
          <div className="col-span-full py-20 text-center rounded-2xl border border-white/7 bg-white/[0.02]">
            <div className="w-14 h-14 rounded-2xl border border-white/10 bg-white/4 flex items-center justify-center mx-auto mb-5">
              <ShieldAlert size={24} className="text-white/30" />
            </div>
            <p className="text-[15px] font-bold text-white/50 mb-1">No budgets for this month</p>
            <p className="text-[13px] text-white/25">Create a monthly spending limit to get started.</p>
          </div>
        ) : budgets.map(b => {
          const pct = b.usagePercentage || 0;
          const barColor = pct > 100 ? 'bg-red-400/60' : pct > 80 ? 'bg-white/40' : 'bg-white/65';
          return (
            <div key={b.id} className="rounded-2xl border border-white/7 bg-white/[0.025] p-6 card-hover">
              <div className="flex justify-between items-start mb-5">
                <div className="flex items-center gap-2.5">
                  <div className={`w-2 h-2 rounded-full ${pct > 100 ? 'bg-red-400/60' : pct > 80 ? 'bg-white/40' : 'bg-white/60'}`} />
                  <h3 className="text-[15px] font-bold text-white/80">{b.category}</h3>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openModal(b)} className="text-white/25 hover:text-white/60 transition-colors" aria-label="Edit"><Edit2 size={15} /></button>
                  <button type="button" onClick={() => handleDelete(b.id)} className="text-white/25 hover:text-red-400/60 transition-colors" aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="flex justify-between text-[12px] font-semibold text-white/35 mb-3">
                <span>Spent: <span className="text-white/65">{formatCurrency(b.spent || 0)}</span></span>
                <span>Limit: <span className="text-white/65">{formatCurrency(b.limitAmount)}</span></span>
              </div>
              <ProgressBar progress={pct} colorClass={barColor} />
              <div className="mt-3 text-right text-[12px] font-bold">
                {pct > 100
                  ? <span className="text-red-400/70">Over by {formatCurrency(b.spent - b.limitAmount)}</span>
                  : <span className="text-white/30">{formatCurrency(b.remaining || 0)} remaining</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <button type="button" aria-label="Close" className="absolute inset-0 cursor-default" onClick={() => setIsOpen(false)} />
          <div className="relative z-[101] w-full max-w-md rounded-3xl bg-[#0e0e0e] border border-white/10 p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-7">
              <h3 className="text-xl font-extrabold text-white">{editing ? 'Edit Budget' : 'Create Budget'}</h3>
              <button type="button" onClick={() => setIsOpen(false)} className="p-2 rounded-xl text-white/30 hover:text-white/70 hover:bg-white/6 transition-all" aria-label="Close"><X size={17} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className={labelCls}>Category</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className={fieldCls} required>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Monthly Limit</label>
                <input type="number" step="0.01" value={limitAmount} onChange={e => setLimitAmount(e.target.value)} placeholder="0.00" className={fieldCls} required />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 py-3 rounded-xl border border-white/10 text-[13px] font-bold text-white/50 hover:text-white/80 hover:bg-white/5 transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-xl btn-primary text-[13px] font-bold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetsPage;
