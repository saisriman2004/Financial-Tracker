import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { BarChart3, PieChart as PieIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

const ReportsPage = () => {
  const [expenseData, setExpenseData] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [expenseRes, trendRes] = await Promise.all([
          api.get('/reports/expenses-by-category'),
          api.get('/reports/monthly-trends'),
        ]);
        setExpenseData(expenseRes.data);
        setTrendData(trendRes.data);
      } catch {
        toast.error('Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-base font-bold text-slate-400">Building your reports…</span>
        </div>
      </div>
    );
  }

  const tooltipStyle = {
    background: 'rgba(15,23,42,0.95)',
    border: 'none',
    borderRadius: '12px',
    color: '#fff',
    fontSize: '13px',
    fontWeight: 'bold',
  };

  return (
    <div className="scroll-snap-section p-8 space-y-8 select-none">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Reports & Analytics</h1>
        <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5">
          Visual breakdowns of your financial data over time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Expenses by Category (Pie) ─────────────── */}
        <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-7">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
              <PieIcon size={16} className="text-indigo-500" />
            </div>
            <div>
              <h3 className="text-[15px] font-extrabold text-slate-800 dark:text-slate-200">
                Expenses by Category
              </h3>
              <p className="text-[12px] font-semibold text-slate-400">Current month breakdown</p>
            </div>
          </div>

          {expenseData.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center gap-3">
              <PieIcon size={36} className="text-indigo-400/30" />
              <p className="text-[13px] font-semibold text-slate-400">No expense data yet. Add some transactions.</p>
            </div>
          ) : (
            <div className="h-72 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${((percent || 0) * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    dataKey="value"
                    strokeWidth={2}
                    stroke="rgba(255,255,255,0.08)"
                  >
                    {expenseData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown) => [`$${Number(value || 0).toFixed(2)}`]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#94a3b8' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* ── Income vs Expenses (Bar) ───────────────── */}
        <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-7">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20">
              <BarChart3 size={16} className="text-violet-500" />
            </div>
            <div>
              <h3 className="text-[15px] font-extrabold text-slate-800 dark:text-slate-200">
                Income vs Expenses
              </h3>
              <p className="text-[12px] font-semibold text-slate-400">Monthly trend</p>
            </div>
          </div>

          {trendData.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center gap-3">
              <BarChart3 size={36} className="text-violet-400/30" />
              <p className="text-[13px] font-semibold text-slate-400">No trend data yet. Keep logging transactions.</p>
            </div>
          ) : (
            <div className="h-72 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }}
                  />
                  <RechartsTooltip
                    contentStyle={tooltipStyle}
                    formatter={(value: unknown) => [`$${Number(value || 0).toFixed(2)}`]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#94a3b8' }}
                  />
                  <Bar dataKey="income"  name="Income"   fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* ── Summary legend ─────────────────────────── */}
      {expenseData.length > 0 && (
        <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-7">
          <h3 className="text-[14px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-5">
            Category Breakdown
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {expenseData.map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-4 rounded-2xl bg-gray-50/60 dark:bg-white/3 border border-gray-200/40 dark:border-white/5"
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                />
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-slate-700 dark:text-slate-300 truncate">{item.name}</p>
                  <p className="text-[12px] font-extrabold text-slate-900 dark:text-white">
                    ${Number(item.value || 0).toFixed(0)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
