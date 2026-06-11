import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, PieChart as PieIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const GRAYS = ['rgba(255,255,255,0.70)','rgba(255,255,255,0.55)','rgba(255,255,255,0.42)','rgba(255,255,255,0.32)','rgba(255,255,255,0.24)','rgba(255,255,255,0.17)','rgba(255,255,255,0.12)'];
const tooltipStyle = { background: 'rgba(8,8,8,0.97)', border: '1px solid rgba(255,255,255,0.10)', borderRadius: '12px', color: '#fff', fontSize: '12px', fontWeight: 700 };

const ReportsPage = () => {
  const [expenseData, setExpenseData] = useState<any[]>([]);
  const [trendData,   setTrendData]   = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [eRes, tRes] = await Promise.all([api.get('/reports/expenses-by-category'), api.get('/reports/monthly-trends')]);
        setExpenseData(eRes.data); setTrendData(tRes.data);
      } catch { toast.error('Failed to load reports'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center h-screen">
      <div className="w-10 h-10 border-2 border-white/15 border-t-white/60 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-8 space-y-8 select-none">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Reports & Analytics</h1>
        <p className="text-[14px] font-medium text-white/35 mt-1.5">Visual breakdowns of your financial data.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie */}
        <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-white/50"><PieIcon size={16} /></div>
            <div><h3 className="text-[14px] font-bold text-white/80">Expenses by Category</h3><p className="text-[11px] text-white/30">Current month</p></div>
          </div>
          {expenseData.length === 0
            ? <div className="h-64 flex items-center justify-center text-[13px] text-white/25">No expense data yet.</div>
            : <div className="h-64"><ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseData} cx="50%" cy="50%" outerRadius={90} dataKey="value" strokeWidth={2} stroke="rgba(0,0,0,0.6)"
                    label={({ name, percent }) => `${name} ${((percent||0)*100).toFixed(0)}%`}>
                    {expenseData.map((_,i) => <Cell key={i} fill={GRAYS[i % GRAYS.length]} />)}
                  </Pie>
                  <RTooltip contentStyle={tooltipStyle} formatter={(v:unknown) => [`$${Number(v||0).toFixed(2)}`]} />
                  <Legend wrapperStyle={{ fontSize:'11px', fontWeight:700, color:'rgba(255,255,255,0.35)' }} />
                </PieChart>
              </ResponsiveContainer></div>
          }
        </div>

        {/* Bar */}
        <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-white/50"><BarChart3 size={16} /></div>
            <div><h3 className="text-[14px] font-bold text-white/80">Income vs Expenses</h3><p className="text-[11px] text-white/30">Monthly trend</p></div>
          </div>
          {trendData.length === 0
            ? <div className="h-64 flex items-center justify-center text-[13px] text-white/25">No trend data yet.</div>
            : <div className="h-64"><ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top:10, right:10, left:-10, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill:'rgba(255,255,255,0.25)', fontSize:11, fontWeight:700 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill:'rgba(255,255,255,0.25)', fontSize:11, fontWeight:700 }} />
                  <RTooltip contentStyle={tooltipStyle} formatter={(v:unknown) => [`$${Number(v||0).toFixed(2)}`]} />
                  <Legend wrapperStyle={{ fontSize:'11px', fontWeight:700, color:'rgba(255,255,255,0.35)' }} />
                  <Bar dataKey="income"  name="Income"   fill="rgba(255,255,255,0.60)" radius={[5,5,0,0]} />
                  <Bar dataKey="expense" name="Expenses" fill="rgba(255,255,255,0.22)" radius={[5,5,0,0]} />
                </BarChart>
              </ResponsiveContainer></div>
          }
        </div>
      </div>

      {/* Legend grid */}
      {expenseData.length > 0 && (
        <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7">
          <p className="text-[11px] font-bold text-white/25 uppercase tracking-widest mb-5">Category Breakdown</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {expenseData.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-white/3 border border-white/6">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: GRAYS[i % GRAYS.length] }} />
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-white/60 truncate">{item.name}</p>
                  <p className="text-[13px] font-extrabold text-white/80">${Number(item.value||0).toFixed(0)}</p>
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
