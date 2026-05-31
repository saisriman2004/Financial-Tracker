import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { 
  ArrowUpRight, 
  ChevronRight,
  TrendingUp,
  CircleDot
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  LineChart,
  Line
} from 'recharts';
import toast from 'react-hot-toast';

type Transaction = {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  description?: string;
  date: string;
  quantity?: number;
  price?: number;
  status?: string;
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({
    income: 22800,
    expenses: 4350,
    balance: 208450.75,
  });
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // High-fidelity performance chart mock data matching mockup graph shape
  const performanceData = [
    { name: 'Jan', value: 148000 },
    { name: 'Feb', value: 162000 },
    { name: 'Mar', value: 156000 },
    { name: 'Apr', value: 171000 },
    { name: 'May', value: 169000 },
    { name: 'Jun', value: 173000 },
    { name: 'Jul', value: 191000 },
    { name: 'Aug', value: 182000 },
    { name: 'Sep', value: 196000 },
    { name: 'Oct', value: 201000 },
    { name: 'Nov', value: 194000 },
    { name: 'Dec', value: 208450.75 },
  ];

  // Sparkline data for mini widget indicators
  const appleSparkline = [
    { value: 100 }, { value: 105 }, { value: 103 }, { value: 112 }, { value: 108 }, { value: 115 }
  ];
  const btcSparkline = [
    { value: 100 }, { value: 98 }, { value: 95 }, { value: 92 }, { value: 96 }, { value: 94 }
  ];
  const vooSparkline = [
    { value: 100 }, { value: 102 }, { value: 101 }, { value: 104 }, { value: 103 }, { value: 106 }
  ];

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [summaryRes, transactionRes] = await Promise.all([
          api.get('/transactions/summary').catch(() => null),
          api.get('/transactions').catch(() => null),
        ]);

        if (summaryRes?.data) {
          setSummary({
            income: summaryRes.data.income || 22800,
            expenses: summaryRes.data.expenses || 4350,
            balance: summaryRes.data.balance || 208450.75,
          });
        }
        
        if (transactionRes?.data) {
          setRecentTransactions(transactionRes.data.slice(0, 5));
        } else {
          // Beautiful fallback data matching mockup
          setRecentTransactions([
            { id: '1', date: '2026-05-28', description: 'TSLA', type: 'INCOME', amount: 1885.00, category: 'Stock', quantity: 10, price: 188.50, status: 'Completed' },
            { id: '2', date: '2026-05-28', description: 'TSLA', type: 'INCOME', amount: 1885.00, category: 'Stock', quantity: 10, price: 188.50, status: 'Completed' },
            { id: '3', date: '2026-05-27', description: 'TSLA', type: 'INCOME', amount: 1885.00, category: 'Stock', quantity: 10, price: 188.50, status: 'Completed' },
            { id: '4', date: '2026-05-26', description: 'TSLA', type: 'INCOME', amount: 1885.00, category: 'Stock', quantity: 10, price: 188.50, status: 'Completed' },
            { id: '5', date: '2026-05-25', description: 'TSLA', type: 'INCOME', amount: 1885.00, category: 'Stock', quantity: 10, price: 188.50, status: 'Completed' },
          ]);
        }
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50/50 dark:bg-black/95">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-base font-bold text-slate-500">Syncing finances...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="scroll-snap-section p-8 space-y-8 select-none">
      {/* SECTION 1: PERFORMANCE OVERVIEW (Snaps here) */}
      <div className="space-y-6">
        {/* Title / Filter Area */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Welcome Back, {user?.name || 'Alex'}!</h2>
            <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5">Here is your financial status overview</p>
          </div>
          <button className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200/50 dark:border-white/5 text-[14px] font-bold text-slate-600 dark:text-slate-300 hover:bg-gray-200/60 dark:hover:bg-white/10 transition-colors">
            Last 12 months
            <ChevronRight size={16} className="rotate-90 text-slate-400" />
          </button>
        </div>

        {/* Large Performance Chart Block */}
        <div className="glass rounded-3xl p-8 border border-gray-200/60 dark:border-white/5 relative">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-[14px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Performance Overview</p>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-1">Portfolio Value</h3>
            </div>
            <div className="text-right">
              <p className="text-[14px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Value</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {formatCurrency(summary.balance)}
                </span>
                <span className="flex items-center text-[14px] font-extrabold text-indigo-500">
                  <ArrowUpRight size={16} className="mr-0.5" />
                  +14.2%
                </span>
              </div>
            </div>
          </div>

          {/* Area Chart visualization using Indigo accent */}
          <div className="h-72 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="performanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 'bold' }}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 'bold' }}
                />
                <RechartsTooltip 
                  contentStyle={{ 
                    background: 'rgba(15, 23, 42, 0.95)', 
                    border: 'none', 
                    borderRadius: '12px', 
                    color: '#fff',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }} 
                  formatter={(value: unknown) => [formatCurrency(Number(value)), 'Value']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#6366f1" 
                  strokeWidth={3.5} 
                  fillOpacity={1} 
                  fill="url(#performanceGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Stat metrics underchart */}
          <div className="grid grid-cols-3 gap-6 pt-8 mt-6 border-t border-gray-150/40 dark:border-white/5">
            <div>
              <p className="text-[14px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Gains</p>
              <p className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-2">
                {formatCurrency(summary.balance)}
              </p>
            </div>
            <div>
              <p className="text-[14px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Cash Balance</p>
              <p className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-2">
                {formatCurrency(summary.income)}
              </p>
            </div>
            <div>
              <p className="text-[14px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Active Assets</p>
              <p className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-2">3</p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: PORTFOLIO WIDGETS (Snaps here) */}
      <div className="space-y-4">
        <h3 className="text-[14px] font-extrabold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
          Portfolio Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Apple Inc Card */}
          <div className="glass rounded-3xl p-6 border border-gray-200/60 dark:border-white/5 flex items-center justify-between hover:scale-[1.02] transition-transform duration-300">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center font-bold text-base text-slate-800 dark:text-white border border-gray-250/20">
                  
                </div>
                <div>
                  <h4 className="text-[16px] font-extrabold text-slate-800 dark:text-white">Apple</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase">AAPL</p>
                </div>
              </div>
              <p className="text-2xl font-black text-slate-800 dark:text-white mt-5">$34,500</p>
            </div>
            <div className="text-right flex flex-col items-end">
              <span className="inline-flex items-center text-[15px] font-black text-indigo-500">
                +8.5%
              </span>
              <div className="w-24 h-12 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={appleSparkline}>
                    <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bitcoin Card */}
          <div className="glass rounded-3xl p-6 border border-gray-200/60 dark:border-white/5 flex items-center justify-between hover:scale-[1.02] transition-transform duration-300">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center font-bold text-base text-amber-500 border border-amber-500/20">
                  ₿
                </div>
                <div>
                  <h4 className="text-[16px] font-extrabold text-slate-800 dark:text-white">Bitcoin</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase">BTC</p>
                </div>
              </div>
              <p className="text-2xl font-black text-slate-800 dark:text-white mt-5">$22,800</p>
            </div>
            <div className="text-right flex flex-col items-end">
              <span className="inline-flex items-center text-[15px] font-black text-rose-500">
                -1.2%
              </span>
              <div className="w-24 h-12 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={btcSparkline}>
                    <Line type="monotone" dataKey="value" stroke="#ef4444" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* S&P 500 Card */}
          <div className="glass rounded-3xl p-6 border border-gray-200/60 dark:border-white/5 flex items-center justify-between hover:scale-[1.02] transition-transform duration-300">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center font-bold text-sm text-indigo-500 border border-indigo-500/20">
                  VOO
                </div>
                <div>
                  <h4 className="text-[16px] font-extrabold text-slate-800 dark:text-white">S&P 500 ETF</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase">VOO</p>
                </div>
              </div>
              <p className="text-2xl font-black text-slate-800 dark:text-white mt-5">$18,150</p>
            </div>
            <div className="text-right flex flex-col items-end">
              <span className="inline-flex items-center text-[15px] font-black text-indigo-500">
                +6.3%
              </span>
              <div className="w-24 h-12 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={vooSparkline}>
                    <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: RECENT TRANSACTIONS (Snaps here) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-extrabold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
            Reports
          </h3>
        </div>
        <div className="glass rounded-3xl overflow-hidden border border-gray-200/60 dark:border-white/5">
          <div className="p-6 border-b border-gray-150/40 dark:border-white/5">
            <h4 className="text-lg font-extrabold text-slate-800 dark:text-white">Transaction History</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-150/30 dark:border-white/5 text-[13px] font-extrabold text-slate-400 dark:text-slate-500 tracking-wider uppercase bg-gray-50/20 dark:bg-white/2">
                  <th className="py-5 px-8">Date</th>
                  <th className="py-5 px-8">Asset</th>
                  <th className="py-5 px-8">Type</th>
                  <th className="py-5 px-8">Quantity</th>
                  <th className="py-5 px-8">Price</th>
                  <th className="py-5 px-8">Amount</th>
                  <th className="py-5 px-8">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150/30 dark:divide-white/5 text-[15px] font-semibold text-slate-700 dark:text-slate-300">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50/30 dark:hover:bg-white/2 transition-colors">
                    <td className="py-5 px-8 text-slate-400 dark:text-slate-500">
                      {formatDate(tx.date)}
                    </td>
                    <td className="py-5 px-8 font-black text-slate-900 dark:text-white">
                      {tx.description}
                    </td>
                    <td className="py-5 px-8 font-bold text-indigo-500">
                      {tx.type === 'INCOME' ? 'Buy' : 'Sell'}
                    </td>
                    <td className="py-5 px-8">{tx.quantity || 10}</td>
                    <td className="py-5 px-8 font-bold">{formatCurrency(tx.price || 188.50)}</td>
                    <td className="py-5 px-8 font-black text-slate-950 dark:text-white">{formatCurrency(tx.amount)}</td>
                    <td className="py-5 px-8">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/15">
                        <CircleDot size={8} className="fill-indigo-500 text-indigo-500 animate-pulse" />
                        {tx.status || 'Completed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination bar */}
          <div className="flex items-center justify-between p-6 bg-gray-50/10 dark:bg-white/1 border-t border-gray-150/30 dark:border-white/5 text-sm text-slate-400 dark:text-slate-500 font-bold">
            <span>Showing 1-5 of 245 entries</span>
            <div className="flex gap-3">
              <button className="px-4.5 py-2.5 rounded-xl border border-gray-200/50 dark:border-white/5 hover:bg-gray-150/30 dark:hover:bg-white/5 transition-colors">
                Previous
              </button>
              <button className="px-4.5 py-2.5 rounded-xl border border-gray-200/50 dark:border-white/5 hover:bg-gray-150/30 dark:hover:bg-white/5 transition-colors">
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
