import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import ProgressBar from '../components/common/ProgressBar';
import { Plus, Edit2, Trash2, Target, Trophy, CalendarDays, X } from 'lucide-react';
import toast from 'react-hot-toast';

const fieldCls = 'w-full px-4 py-3 rounded-xl border border-white/10 bg-white/4 text-white font-medium text-[14px] placeholder-white/20 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all';
const labelCls = 'block text-[11px] font-bold text-white/35 mb-2 uppercase tracking-widest';

const SavingsGoalsPage = () => {
  const [goals,   setGoals]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen,  setIsOpen]  = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [title,   setTitle]   = useState('');
  const [target,  setTarget]  = useState('');
  const [current, setCurrent] = useState('');
  const [deadline, setDeadline] = useState('');

  const fetchGoals = async () => {
    try { const r = await api.get('/goals'); setGoals(r.data); }
    catch { toast.error('Failed to load goals'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchGoals(); }, []);

  const openModal = (g?: any) => {
    if (g) { setEditing(g); setTitle(g.title); setTarget(g.targetAmount.toString()); setCurrent(g.currentAmount.toString()); setDeadline(g.deadline ? new Date(g.deadline).toISOString().split('T')[0] : ''); }
    else   { setEditing(null); setTitle(''); setTarget(''); setCurrent('0'); setDeadline(''); }
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !target) return toast.error('Title and target amount are required');
    try {
      const payload = { title, targetAmount: parseFloat(target), currentAmount: parseFloat(current) || 0, deadline: deadline || null };
      if (editing) { await api.put(`/goals/${editing.id}`, payload); toast.success('Goal updated'); }
      else         { await api.post('/goals', payload);              toast.success('Goal created'); }
      fetchGoals(); setIsOpen(false);
    } catch (err: any) { toast.error(err.response?.data?.message || 'Error saving goal'); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this goal?')) return;
    try { await api.delete(`/goals/${id}`); toast.success('Goal deleted'); fetchGoals(); }
    catch { toast.error('Failed to delete goal'); }
  };

  return (
    <div className="p-8 space-y-8 select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Savings Goals</h1>
          <p className="text-[14px] font-medium text-white/35 mt-1.5">Track progress toward the things that matter.</p>
        </div>
        <button type="button" onClick={() => openModal()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-[13px] font-bold flex-shrink-0">
          <Plus size={16} /> New Goal
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {loading ? (
          <div className="col-span-full py-16 text-center">
            <div className="w-10 h-10 border-2 border-white/15 border-t-white/60 rounded-full animate-spin mx-auto mb-4" />
          </div>
        ) : goals.length === 0 ? (
          <div className="col-span-full py-20 text-center rounded-2xl border border-white/7 bg-white/[0.02]">
            <div className="w-14 h-14 rounded-2xl border border-white/10 bg-white/4 flex items-center justify-center mx-auto mb-5">
              <Target size={24} className="text-white/30" />
            </div>
            <p className="text-[15px] font-bold text-white/50 mb-1">No goals yet</p>
            <p className="text-[13px] text-white/25 mb-6">Create your first goal to start building toward it.</p>
            <button type="button" onClick={() => openModal()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-[13px] font-bold">
              <Plus size={14} /> Create goal
            </button>
          </div>
        ) : goals.map(g => {
          const pct  = Math.min(Math.round((g.currentAmount / g.targetAmount) * 100) || 0, 100);
          const done = pct >= 100;
          return (
            <div key={g.id} className="rounded-2xl border border-white/7 bg-white/[0.025] p-7 card-hover group">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center text-white/40">
                    {done ? <Trophy size={20} /> : <Target size={20} />}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-white/80 group-hover:text-white transition-colors">{g.title}</h3>
                    {g.deadline && (
                      <div className="flex items-center gap-1 mt-0.5 text-[11px] font-semibold text-white/30">
                        <CalendarDays size={11} /><span>Due {formatDate(g.deadline)}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => openModal(g)} className="text-white/25 hover:text-white/60 transition-colors" aria-label="Edit"><Edit2 size={15} /></button>
                  <button type="button" onClick={() => handleDelete(g.id)} className="text-white/25 hover:text-red-400/60 transition-colors" aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="flex justify-between items-baseline mb-3">
                <div>
                  <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest mb-1">Saved</p>
                  <p className="text-2xl font-black text-white">{formatCurrency(g.currentAmount)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest mb-1">Target</p>
                  <p className="text-[15px] font-bold text-white/45">{formatCurrency(g.targetAmount)}</p>
                </div>
              </div>
              <ProgressBar progress={pct} colorClass={done ? 'bg-white/70' : 'bg-white/50'} heightClass="h-2" />
              <div className="mt-3 flex justify-between items-center">
                <span className="text-[12px] font-extrabold text-white/50">{pct}% complete</span>
                {done
                  ? <span className="text-[12px] font-bold text-white/60 flex items-center gap-1"><Trophy size={12} />Goal reached!</span>
                  : <span className="text-[12px] font-semibold text-white/30">{formatCurrency(g.targetAmount - g.currentAmount)} to go</span>}
              </div>
            </div>
          );
        })}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <button type="button" aria-label="Close" className="absolute inset-0 cursor-default" onClick={() => setIsOpen(false)} />
          <div className="relative z-[101] w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0e0e0e] border border-white/10 p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-7">
              <h3 className="text-xl font-extrabold text-white">{editing ? 'Edit Goal' : 'Create Goal'}</h3>
              <button type="button" onClick={() => setIsOpen(false)} className="p-2 rounded-xl text-white/30 hover:text-white/70 hover:bg-white/6 transition-all" aria-label="Close"><X size={17} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div><label className={labelCls}>Goal title</label><input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. New Car, Vacation" className={fieldCls} required /></div>
              <div><label className={labelCls}>Target amount</label><input type="number" step="0.01" value={target} onChange={e => setTarget(e.target.value)} placeholder="0.00" className={fieldCls} required /></div>
              <div><label className={labelCls}>Already saved</label><input type="number" step="0.01" value={current} onChange={e => setCurrent(e.target.value)} placeholder="0.00" className={fieldCls} /></div>
              <div><label className={labelCls}>Deadline <span className="normal-case font-normal text-white/20">(optional)</span></label><input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className={fieldCls} /></div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 py-3 rounded-xl border border-white/10 text-[13px] font-bold text-white/50 hover:text-white/80 hover:bg-white/5 transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-xl btn-primary text-[13px] font-bold">{editing ? 'Update' : 'Create Goal'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavingsGoalsPage;
