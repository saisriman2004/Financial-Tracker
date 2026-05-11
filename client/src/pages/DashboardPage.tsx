import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import StatCard from '../components/common/StatCard';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet,
  Activity,
  FlaskConical,
  ReceiptText
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';

type Transaction = {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  description?: string;
  date: string;
};

type TrendPoint = {
  name: string;
  income: number;
  expense: number;
};

type IntelligenceSummary = {
  healthScore: number;
  weather: string;
  forecast: {
    currentBalance: number;
    thirtyDayBalance: number;
    ninetyDayBalance: number;
  };
  signals: string[];
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({
    income: 0,
    expenses: 0,
    balance: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [trendData, setTrendData] = useState<TrendPoint[]>([]);
  const [intelligence, setIntelligence] = useState<IntelligenceSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [summaryRes, transactionRes, trendRes, intelligenceRes] = await Promise.all([
          api.get('/transactions/summary'),
          api.get('/transactions'),
          api.get('/reports/monthly-trends'),
          api.get('/reports/financial-intelligence'),
        ]);

        setSummary(summaryRes.data);
        setRecentTransactions(transactionRes.data.slice(0, 6));
        setTrendData(trendRes.data);
        setIntelligence(intelligenceRes.data);
      } catch {
        toast.error('Failed to load dashboard summary');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your finances today.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Balance"
          value={formatCurrency(summary.balance)}
          icon={<Wallet className="text-blue-600" size={24} />}
          colorClass="bg-blue-100"
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(summary.income)}
          icon={<ArrowUpRight className="text-emerald-600" size={24} />}
          colorClass="bg-emerald-100"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(summary.expenses)}
          icon={<ArrowDownRight className="text-rose-600" size={24} />}
          colorClass="bg-rose-100"
        />
        <StatCard
          title="Savings Rate"
          value={
            summary.income > 0
              ? `${Math.round(((summary.income - summary.expenses) / summary.income) * 100)}%`
              : '0%'
          }
          icon={<Activity className="text-indigo-600" size={24} />}
          colorClass="bg-indigo-100"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 xl:col-span-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Income vs expenses</h2>
              <p className="text-sm text-gray-500">Monthly movement based on your transaction history.</p>
            </div>
          </div>
          <div className="h-80 min-w-0">
            {trendData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-gray-500">No trend data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} width={56} />
                  <RechartsTooltip formatter={(value: unknown) => formatCurrency(Number(value || 0))} />
                  <Bar dataKey="income" name="Income" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#e11d48" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <FlaskConical className="text-indigo-600" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">Money Lab pulse</h2>
          </div>
          {intelligence ? (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-indigo-50 p-4">
                  <p className="text-xs font-medium text-indigo-700">Weather</p>
                  <p className="mt-1 text-xl font-bold text-indigo-950">{intelligence.weather}</p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-4">
                  <p className="text-xs font-medium text-emerald-700">Score</p>
                  <p className="mt-1 text-xl font-bold text-emerald-950">{intelligence.healthScore}/100</p>
                </div>
              </div>
              <div className="h-40 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={[
                      { name: 'Now', balance: intelligence.forecast.currentBalance },
                      { name: '30d', balance: intelligence.forecast.thirtyDayBalance },
                      { name: '90d', balance: intelligence.forecast.ninetyDayBalance },
                    ]}
                    margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="dashboardForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <RechartsTooltip formatter={(value: unknown) => formatCurrency(Number(value || 0))} />
                    <Area dataKey="balance" name="Forecast" type="monotone" stroke="#4f46e5" fill="url(#dashboardForecast)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="text-sm leading-6 text-gray-600">{intelligence.signals[0]}</p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Add more data to unlock Money Lab signals.</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-5">
          <ReceiptText className="text-slate-600" size={20} />
          <h2 className="text-lg font-semibold text-gray-900">Recent transactions</h2>
        </div>
        {recentTransactions.length === 0 ? (
          <div className="py-8 text-center text-gray-500">No transactions yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-medium text-gray-900">{transaction.description || transaction.category}</p>
                  <p className="text-sm text-gray-500">
                    {transaction.category} on {formatDate(transaction.date)}
                  </p>
                </div>
                <div className={transaction.type === 'INCOME' ? 'font-semibold text-emerald-600' : 'font-semibold text-gray-900'}>
                  {transaction.type === 'INCOME' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
