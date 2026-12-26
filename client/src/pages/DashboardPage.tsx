import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, monthKeyOf } from '../utils/formatDate';
import { countsTowardTotals } from '../utils/totals';
import {
  ArrowDownRight,
  ArrowUpRight,
  Briefcase,
  CircleDollarSign,
  Lightbulb,
  Plus,
  ReceiptText,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';

type Transaction = {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  category: string;
  description?: string | null;
  date: string;
};

type Summary = {
  income: number;
  expenses: number;
  balance: number;
};

type Holding = {
  id: string;
  symbol: string;
  assetName: string;
  assetType: string;
  quantity: number;
  averageBuyPrice: number;
  currentPrice: number;
  marketValue: number;
};

type Insight = {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'success';
  value?: number | null;
};

const emptySummary: Summary = { income: 0, expenses: 0, balance: 0 };

const tooltipStyle = {
  background: 'rgba(8,8,8,0.97)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '12px',
  fontWeight: 700,
};

const monthLabel = (key: string) =>
  new Date(`${key}-01T00:00:00Z`).toLocaleString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });

const buildCashflow = (transactions: Transaction[]) => {
  const buckets = new Map<string, { name: string; income: number; expenses: number; balance: number }>();

  transactions.forEach((tx) => {
    if (!countsTowardTotals(tx)) return;
    const key = monthKeyOf(tx.date);
    const current = buckets.get(key) ?? { name: monthLabel(key), income: 0, expenses: 0, balance: 0 };
    if (tx.type === 'INCOME') current.income += tx.amount;
    if (tx.type === 'EXPENSE') current.expenses += tx.amount;
    current.balance = current.income - current.expenses;
    buckets.set(key, current);
  });

  return [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value);
};

const EmptyState = ({
  icon,
  title,
  message,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  message: string;
  action?: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-white/7 bg-white/[0.02] p-10 text-center">
    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/4 text-white/30">
      {icon}
    </div>
    <p className="mb-1 text-[15px] font-bold text-white/55">{title}</p>
    <p className="mx-auto max-w-sm text-[13px] leading-relaxed text-white/28">{message}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryRes, txRes, holdingsRes, insightsRes] = await Promise.all([
          api.get('/transactions/summary'),
          api.get('/transactions'),
          api.get('/portfolio/holdings'),
          api.get('/insights').catch(() => ({ data: [] })),
        ]);

        setSummary({
          income: summaryRes.data?.income ?? 0,
          expenses: summaryRes.data?.expenses ?? 0,
          balance: summaryRes.data?.balance ?? 0,
        });
        setTransactions(txRes.data ?? []);
        setHoldings(holdingsRes.data ?? []);
        setInsights(insightsRes.data ?? []);
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const recent = transactions.slice(0, 5);
  const cashflowData = useMemo(() => buildCashflow(transactions), [transactions]);
  const hasTransactions = transactions.length > 0;
  const portfolioValue = holdings.reduce((sum, holding) => sum + (holding.marketValue ?? 0), 0);

  if (loading) {
    return (
      <div className="flex h-full min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-white/60" />
          <span className="text-[13px] font-semibold text-white/30">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8 select-none">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-white/25">Financial command center</p>
          <h1 className="text-3xl font-extrabold text-white">
            Welcome back, {user?.name?.split(' ')[0] ?? 'there'}
          </h1>
          <p className="mt-1.5 text-[14px] font-medium text-white/35">
            Your dashboard reflects only your saved transactions and portfolio assets.
          </p>
        </div>
        <Link
          to="/transactions"
          className="inline-flex items-center justify-center gap-2 rounded-xl btn-primary px-5 py-2.5 text-[13px] font-bold"
        >
          <Plus size={16} />
          Add Transaction
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          { label: 'Total income', value: summary.income, icon: <ArrowUpRight size={17} />, tone: 'text-positive' },
          { label: 'Total expenses', value: summary.expenses, icon: <ArrowDownRight size={17} />, tone: 'text-negative' },
          { label: 'Current balance', value: summary.balance, icon: <Wallet size={17} />, tone: 'text-white' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-white/7 bg-white/[0.025] p-6 card-hover">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/25">{stat.label}</p>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/40">
                {stat.icon}
              </div>
            </div>
            <p className={`text-3xl font-black ${stat.tone}`}>{formatCurrency(stat.value)}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7 xl:col-span-2">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-white/25">Cashflow</p>
              <h2 className="text-[18px] font-extrabold text-white">Income vs. expenses</h2>
            </div>
            <div className="rounded-xl border border-white/8 bg-white/4 px-4 py-3 text-right">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-white/25">Net balance</p>
              <p className="text-xl font-black text-white/80">{formatCurrency(summary.balance)}</p>
            </div>
          </div>

          {cashflowData.length === 0 ? (
            <EmptyState
              icon={<CircleDollarSign size={24} />}
              title="No financial activity yet"
              message="Add income or expenses to turn this space into a real cashflow chart."
            />
          ) : (
            <div className="h-72 min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={cashflowData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffffff" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffffff" stopOpacity={0.07} />
                      <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 11, fontWeight: 700 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 11, fontWeight: 700 }} />
                  <RTooltip contentStyle={tooltipStyle} formatter={(value: unknown) => [formatCurrency(Number(value ?? 0))]} />
                  <Area type="monotone" dataKey="income" name="Income" stroke="rgba(255,255,255,0.65)" strokeWidth={2} fill="url(#incomeGradient)" />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="rgba(255,255,255,0.28)" strokeWidth={2} fill="url(#expenseGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-white/25">Insights</p>
              <h2 className="text-[18px] font-extrabold text-white">Money signals</h2>
            </div>
            <Lightbulb size={18} className="text-white/35" />
          </div>
          {insights.length === 0 ? (
            <EmptyState
              icon={<Lightbulb size={24} />}
              title="No insights yet"
              message="Add transactions, budgets, or goals to unlock rule-based financial suggestions."
            />
          ) : (
            <div className="space-y-3">
              {insights.slice(0, 4).map((insight) => (
                <div key={insight.id} className="rounded-xl border border-white/6 bg-white/3 p-4">
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <h3 className="text-[13px] font-bold text-white/70">{insight.title}</h3>
                    <span className="rounded-full border border-white/8 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/25">
                      {insight.severity}
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed text-white/38">{insight.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-white/7 bg-white/[0.02] xl:col-span-2">
          <div className="flex items-center justify-between border-b border-white/6 p-6">
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-white/25">Recent transactions</p>
              <h2 className="text-[18px] font-extrabold text-white">Latest activity</h2>
            </div>
            <Link to="/transactions" className="text-[12px] font-bold text-white/40 hover:text-white/70">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<ReceiptText size={24} />}
                title="No transactions yet"
                message="New accounts start clean. Add your first income or expense when you are ready."
                action={
                  <Link to="/transactions" className="inline-flex items-center gap-2 rounded-xl btn-primary px-5 py-2.5 text-[13px] font-bold">
                    <Plus size={14} />
                    Add transaction
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-white/6">
                    {['Date', 'Description', 'Category', 'Type', 'Amount'].map((header) => (
                      <th key={header} className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-white/25">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/4 text-[13px]">
                  {recent.map((tx) => (
                    <tr key={tx.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-6 py-4 text-[12px] text-white/32">{formatDate(tx.date)}</td>
                      <td className="px-6 py-4 font-bold text-white/80">{tx.description ?? 'Unlabeled transaction'}</td>
                      <td className="px-6 py-4 text-white/42">{tx.category}</td>
                      <td className={`px-6 py-4 font-semibold ${tx.type === 'INCOME' ? 'text-positive' : 'text-negative'}`}>
                        {tx.type === 'INCOME' ? 'Income' : 'Expense'}
                      </td>
                      <td className={`px-6 py-4 font-black ${tx.type === 'INCOME' ? 'text-positive' : 'text-negative'}`}>
                        {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-white/25">Portfolio</p>
              <h2 className="text-[18px] font-extrabold text-white">Assets</h2>
            </div>
            <Briefcase size={18} className="text-white/35" />
          </div>
          <div className="mb-5 rounded-xl border border-white/8 bg-white/4 p-4">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-white/25">Market value</p>
            <p className="text-2xl font-black text-white">{formatCurrency(portfolioValue)}</p>
          </div>
          {holdings.length === 0 ? (
            <EmptyState
              icon={<Briefcase size={24} />}
              title="No portfolio assets yet"
              message="Add holdings when you want to track stocks, ETFs, crypto, or custom assets."
              action={
                <Link to="/portfolio" className="inline-flex items-center gap-2 rounded-xl btn-primary px-5 py-2.5 text-[13px] font-bold">
                  <Plus size={14} />
                  Add asset
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {holdings.slice(0, 4).map((holding) => (
                <div key={holding.id} className="flex items-center justify-between gap-4 rounded-xl border border-white/6 bg-white/3 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-white/75">{holding.symbol}</p>
                    <p className="truncate text-[11px] text-white/30">{holding.assetName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-black text-white/70">{formatCurrency(holding.marketValue ?? 0)}</p>
                    <p className="text-[11px] text-white/28">{holding.quantity} units</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
