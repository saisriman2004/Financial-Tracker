import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { ArrowUpRight, ArrowDownRight, ChevronDown, CircleDot } from 'lucide-react';
import {
  Area, AreaChart, ResponsiveContainer, Tooltip as RTooltip,
  XAxis, YAxis, LineChart, Line,
} from 'recharts';
import toast from 'react-hot-toast';

type Transaction = {
  id: string; type: 'INCOME' | 'EXPENSE'; amount: number; category: string;
  description?: string; date: string; quantity?: number; price?: number; status?: string;
};

const tooltipStyle = {
  background: 'rgba(8,8,8,0.97)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: '12px', color: '#fff', fontSize: '12px', fontWeight: 700,
};

const perfData = [
  { name: 'Jan', value: 148000 }, { name: 'Feb', value: 162000 }, { name: 'Mar', value: 156000 },
  { name: 'Apr', value: 171000 }, { name: 'May', value: 169000 }, { name: 'Jun', value: 173000 },
  { name: 'Jul', value: 191000 }, { name: 'Aug', value: 182000 }, { name: 'Sep', value: 196000 },
  { name: 'Oct', value: 201000 }, { name: 'Nov', value: 194000 }, { name: 'Dec', value: 208450 },
];
const appleSpk = [{ v:100 },{ v:105 },{ v:103 },{ v:112 },{ v:108 },{ v:115 }];
const btcSpk   = [{ v:100 },{ v:98  },{ v:95  },{ v:92  },{ v:96  },{ v:94  }];
const vooSpk   = [{ v:100 },{ v:102 },{ v:101 },{ v:104 },{ v:103 },{ v:106 }];

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ income: 22800, expenses: 4350, balance: 208450.75 });
  const [recent,  setRecent]  = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, tRes] = await Promise.all([
          api.get('/transactions/summary').catch(() => null),
          api.get('/transactions').catch(() => null),
        ]);
        if (sRes?.data) setSummary({ income: sRes.data.income || 22800, expenses: sRes.data.expenses || 4350, balance: sRes.data.balance || 208450.75 });
        if (tRes?.data) setRecent(tRes.data.slice(0, 5));
        else setRecent([
          { id:'1', date:'2026-05-28', description:'Web design gig', type:'INCOME', amount:500,  category:'Freelance', quantity:10, price:188.5, status:'Completed' },
          { id:'2', date:'2026-06-15', description:'Dining out',     type:'EXPENSE', amount:200, category:'Food',      quantity:10, price:188.5, status:'Completed' },
        ]);
      } catch { toast.error('Failed to load dashboard'); }
      finally   { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center h-full min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-white/15 border-t-white/60 rounded-full animate-spin" />
        <span className="text-[13px] font-semibold text-white/30">Loading…</span>
      </div>
    </div>
  );

  return (
    <div className="p-8 space-y-8 select-none">

      {/* ── Header ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'Alex'}
          </h2>
          <p className="text-[14px] text-white/35 mt-1.5">Here is your financial overview</p>
        </div>
        <button className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 bg-white/3 text-[13px] font-semibold text-white/50 hover:text-white/80 hover:bg-white/6 transition-colors">
          Last 12 months <ChevronDown size={14} className="text-white/30" />
        </button>
      </div>

      {/* ── Performance chart ────────────────────────────────── */}
      <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-[11px] font-bold text-white/25 uppercase tracking-widest mb-1">Performance Overview</p>
            <h3 className="text-[15px] font-bold text-white/70">Portfolio Value</h3>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-bold text-white/25 uppercase tracking-widest mb-1">Total Value</p>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-black text-white">{formatCurrency(summary.balance)}</span>
              {/* Positive change — green */}
              <span className="flex items-center gap-0.5 text-[13px] font-extrabold text-positive">
                <ArrowUpRight size={14} />+14.2%
              </span>
            </div>
          </div>
        </div>

        <div className="h-64 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={perfData} margin={{ top:10, right:10, left:-10, bottom:0 }}>
              <defs>
                <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ffffff" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="#ffffff" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill:'rgba(255,255,255,0.25)', fontSize:11, fontWeight:700 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill:'rgba(255,255,255,0.25)', fontSize:11, fontWeight:700 }} />
              <RTooltip contentStyle={tooltipStyle} formatter={(v:unknown) => [formatCurrency(Number(v)), 'Value']} />
              <Area type="monotone" dataKey="value" stroke="rgba(255,255,255,0.5)" strokeWidth={2} fillOpacity={1} fill="url(#perfGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-6 mt-6 border-t border-white/6">
          {[
            { l:'Total Gains',   v: formatCurrency(summary.balance), positive: true  },
            { l:'Cash Balance',  v: formatCurrency(summary.income),  positive: true  },
            { l:'Active Assets', v: '3',                             positive: null  },
          ].map(s => (
            <div key={s.l}>
              <p className="text-[11px] font-bold text-white/25 uppercase tracking-widest mb-2">{s.l}</p>
              <p className={`text-2xl font-black ${s.positive === true ? 'text-positive' : s.positive === false ? 'text-negative' : 'text-white/80'}`}>
                {s.v}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Portfolio widgets ────────────────────────────────── */}
      <div>
        <p className="text-[11px] font-bold text-white/25 uppercase tracking-widest mb-4">Portfolio Overview</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { name:'Apple',      ticker:'AAPL', val:'$34,500', pct:'+8.5%', data:appleSpk, up:true  },
            { name:'Bitcoin',    ticker:'BTC',  val:'$22,800', pct:'-1.2%', data:btcSpk,   up:false },
            { name:'S&P 500 ETF',ticker:'VOO',  val:'$18,150', pct:'+6.3%', data:vooSpk,   up:true  },
          ].map(a => (
            <div key={a.ticker} className="rounded-2xl border border-white/7 bg-white/[0.025] p-6 flex items-center justify-between card-hover">
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-[10px] font-black text-white/50">
                    {a.ticker.slice(0,4)}
                  </div>
                  <div>
                    <h4 className="text-[14px] font-bold text-white/80">{a.name}</h4>
                    <p className="text-[11px] text-white/30 font-bold uppercase">{a.ticker}</p>
                  </div>
                </div>
                <p className="text-2xl font-black text-white">{a.val}</p>
              </div>
              <div className="text-right flex flex-col items-end">
                {/* Green or red percentage */}
                <span className={`text-[14px] font-black ${a.up ? 'text-positive' : 'text-negative'}`}>
                  {a.pct}
                </span>
                <div className="w-20 h-10 mt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={a.data}>
                      <Line
                        type="monotone" dataKey="v"
                        stroke={a.up ? 'rgba(74,222,128,0.6)' : 'rgba(248,113,113,0.6)'}
                        strokeWidth={2} dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Recent transactions ──────────────────────────────── */}
      <div>
        <p className="text-[11px] font-bold text-white/25 uppercase tracking-widest mb-4">Transaction History</p>
        <div className="rounded-2xl border border-white/7 bg-white/[0.02] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-white/6">
                  {['Date','Asset','Type','Qty','Price','Amount','Status'].map(h => (
                    <th key={h} className="py-4 px-6 text-left text-[11px] font-black text-white/25 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/4 text-[13px]">
                {recent.map(tx => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-6 text-white/30 text-[12px]">{formatDate(tx.date)}</td>
                    <td className="py-4 px-6 font-bold text-white/80">{tx.description}</td>
                    {/* Buy = green, Sell = red */}
                    <td className={`py-4 px-6 font-semibold ${tx.type === 'INCOME' ? 'text-positive' : 'text-negative'}`}>
                      {tx.type === 'INCOME' ? 'Buy' : 'Sell'}
                    </td>
                    <td className="py-4 px-6 text-white/45">{tx.quantity || 10}</td>
                    <td className="py-4 px-6 font-semibold text-white/45">{formatCurrency(tx.price || 188.5)}</td>
                    {/* Amount green for income, red for expense */}
                    <td className={`py-4 px-6 font-black ${tx.type === 'INCOME' ? 'text-positive' : 'text-negative'}`}>
                      {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white/40 border border-white/10 bg-white/4 px-2.5 py-1 rounded-full">
                        <CircleDot size={7} className="text-emerald-400/70" />
                        {tx.status || 'Completed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between p-5 border-t border-white/6 text-[12px] text-white/25 font-semibold">
            <span>Showing {recent.length} recent entries</span>
            <div className="flex gap-2">
              {['Previous','Next'].map(l => (
                <button key={l} className="px-4 py-2 rounded-xl border border-white/8 hover:bg-white/5 text-white/40 hover:text-white/70 transition-colors">{l}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default DashboardPage;
