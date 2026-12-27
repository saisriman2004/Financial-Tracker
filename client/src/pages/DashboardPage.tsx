import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Briefcase, Check, CalendarClock, PiggyBank, Plus, Sparkles, Target, Upload, X,
} from 'lucide-react';
import api from '../services/api';
import { financeApi } from '../services/financeApi';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../utils/formatCurrency';
import { currentMonthKey, formatDate } from '../utils/formatDate';
import PacingChart from '../components/insights/PacingChart';
import { monthLabel, SPENDING } from '../components/insights/chartTheme';
import type { MonthlyAnalytics, Transaction } from '../types/finance';

type BudgetProgress = { id: string; category: string; limitAmount: number; spent: number; usagePercentage: number };
type Holding = { id: string; symbol: string; assetName: string; quantity: number; marketValue?: number | null };
type Goal = { id: string; title: string; targetAmount: number; currentAmount: number };

const ONBOARDING_KEY = 'fintrack:onboardingDismissed';

const card = 'rounded-2xl border border-white/7 bg-white/[0.025]';

const greeting = (now = new Date()) => {
  const h = now.getHours();
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

/** Same calendar day next month, for "next charge" estimates. */
const nextCharge = (iso: string) => {
  const d = new Date(iso);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last))).toISOString();
};

const Skeleton = ({ className }: { className: string }) => <div aria-hidden className={`animate-pulse rounded-lg bg-white/[0.06] ${className}`} />;

const CardHeader = ({ title, to, linkLabel }: { title: string; to?: string; linkLabel?: string }) => (
  <div className="mb-4 flex items-center justify-between">
    <h2 className="text-[15px] font-extrabold text-white">{title}</h2>
    {to && (
      <Link to={to} className="inline-flex items-center gap-1 text-[12px] font-semibold text-white/40 transition-colors hover:text-white/80">
        {linkLabel ?? 'View all'} <ArrowRight size={12} />
      </Link>
    )}
  </div>
);

const Change = ({ value, betterWhenLower }: { value: number | null; betterWhenLower?: boolean }) => {
  if (value === null) return <span className="text-white/35">No data last month</span>;
  if (value === 0) return <span className="text-white/45">Same as last month</span>;
  const up = value > 0;
  const good = betterWhenLower ? !up : up;
  return (
    <span className={`inline-flex items-center gap-0.5 font-bold ${good ? 'text-positive' : 'text-negative'}`}>
      {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
      {Math.abs(value).toFixed(0)}% {up ? 'more' : 'less'} than last month
    </span>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const month = currentMonthKey();
  const [analytics, setAnalytics] = useState<MonthlyAnalytics | null>(null);
  const [budgets, setBudgets] = useState<BudgetProgress[] | null>(null);
  const [recent, setRecent] = useState<Transaction[] | null>(null);
  const [hasAnyTransactions, setHasAnyTransactions] = useState(false);
  const [holdings, setHoldings] = useState<Holding[] | null>(null);
  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [onboardingDismissed, setOnboardingDismissed] = useState(() => localStorage.getItem(ONBOARDING_KEY) === '1');

  useEffect(() => {
    let active = true;
    const safe = <T,>(p: Promise<T>, fallback: T) => p.catch(() => fallback);
    Promise.all([
      financeApi.monthly(month).catch(() => null),
      safe(api.get<BudgetProgress[]>('/budgets/progress').then((r) => r.data), []),
      safe(api.get<{ items: Transaction[]; total: number }>('/transactions?page=1&pageSize=6').then((r) => r.data), { items: [], total: 0 }),
      safe(api.get<Holding[]>('/portfolio/holdings').then((r) => r.data), []),
      safe(api.get<Goal[]>('/goals').then((r) => r.data), []),
    ]).then(([monthly, budgetList, page, holdingList, goalList]) => {
      if (!active) return;
      if (!monthly) setFailed(true);
      setAnalytics(monthly);
      setBudgets(budgetList);
      setRecent(page.items);
      setHasAnyTransactions(page.total > 0);
      setHoldings(holdingList);
      setGoals(goalList);
    });
    return () => {
      active = false;
    };
  }, [month]);

  const loading = recent === null;
  const totals = analytics?.totals;
  const firstName = (user?.name || '').split(' ')[0] || 'there';
  const portfolioValue = (holdings ?? []).reduce((sum, h) => sum + (h.marketValue ?? 0), 0);
  const budgetsOver = (budgets ?? []).filter((b) => b.usagePercentage >= 100).length;
  const budgetLeft = (budgets ?? []).reduce((sum, b) => sum + Math.max(b.limitAmount - b.spent, 0), 0);

  const upcoming = useMemo(
    () =>
      (analytics?.recurring.items ?? [])
        .map((r) => ({ ...r, next: nextCharge(r.lastDate) }))
        .sort((a, b) => a.next.localeCompare(b.next))
        .slice(0, 5),
    [analytics],
  );

  const steps = [
    { done: hasAnyTransactions, label: 'Import a bank statement', hint: 'Bring in months of history in one upload.', to: '/import', icon: <Upload size={15} /> },
    { done: (budgets ?? []).length > 0, label: 'Set a monthly budget', hint: 'Get a heads-up before you overspend.', to: '/budgets', icon: <PiggyBank size={15} /> },
    { done: (goals ?? []).length > 0, label: 'Create a savings goal', hint: 'Give your savings a target and a date.', to: '/goals', icon: <Target size={15} /> },
  ];
  const stepsDone = steps.filter((s) => s.done).length;
  const showOnboarding = !loading && !onboardingDismissed && stepsDone < steps.length;

  const dismissOnboarding = () => {
    localStorage.setItem(ONBOARDING_KEY, '1');
    setOnboardingDismissed(true);
  };

  return (
    <div className="space-y-6 p-5 sm:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-white/30">{monthLabel(month)}</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {greeting()}, {firstName}
          </h1>
        </div>
        <div className="flex gap-2.5">
          <Link to="/import" className="btn-secondary inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13px] font-bold sm:flex-none">
            <Upload size={15} /> Import<span className="hidden sm:inline"> statement</span>
          </Link>
          <Link to="/transactions?new=1" className="btn-primary inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13px] font-bold sm:flex-none">
            <Plus size={15} /> Add<span className="hidden sm:inline"> transaction</span>
          </Link>
        </div>
      </div>

      {failed && (
        <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.04] px-5 py-4 text-[13px] text-red-100/80">
          Some of your numbers could not be loaded. Refresh the page to try again.
        </div>
      )}

      {/* Getting started */}
      {showOnboarding && (
        <section className={`${card} p-6`} aria-label="Getting started">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[15px] font-extrabold text-white">Get set up</h2>
              <p className="mt-0.5 text-[13px] text-white/40">
                {stepsDone} of {steps.length} done. A few minutes now makes every number below useful.
              </p>
            </div>
            <button type="button" onClick={dismissOnboarding} aria-label="Hide getting started" className="rounded-lg p-1.5 text-white/30 hover:bg-white/5 hover:text-white/70">
              <X size={15} />
            </button>
          </div>
          <div className="mb-5 h-1 overflow-hidden rounded-full bg-white/8">
            <div className="h-full rounded-full bg-white/70 transition-all" style={{ width: `${(stepsDone / steps.length) * 100}%` }} />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {steps.map((step) => (
              <Link
                key={step.label}
                to={step.to}
                className={`group flex items-start gap-3 rounded-xl border p-4 transition-colors ${
                  step.done ? 'border-white/5 bg-white/[0.015]' : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                }`}
              >
                <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg ${step.done ? 'bg-white/80 text-black' : 'border border-white/12 text-white/50'}`}>
                  {step.done ? <Check size={14} strokeWidth={3} /> : step.icon}
                </span>
                <span>
                  <span className={`block text-[13px] font-bold ${step.done ? 'text-white/40 line-through' : 'text-white/85'}`}>{step.label}</span>
                  <span className="mt-0.5 block text-[12px] text-white/35">{step.hint}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* This month at a glance */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="This month">
        {[
          {
            label: 'Spent this month',
            value: totals ? formatCurrency(totals.expenses) : null,
            foot: analytics ? <Change value={analytics.changeVsPrevious.expenses} betterWhenLower /> : null,
          },
          {
            label: 'Income this month',
            value: totals ? formatCurrency(totals.income) : null,
            foot: analytics ? <Change value={analytics.changeVsPrevious.income} /> : null,
          },
          {
            label: 'Saved this month',
            value: totals ? formatCurrency(totals.net) : null,
            foot: totals ? (
              <span className="text-white/45">
                {totals.income > 0 && totals.savingsRate !== null ? `${Math.round(totals.savingsRate)}% of income` : 'No income recorded yet'}
              </span>
            ) : null,
          },
          {
            label: 'Left in budgets',
            value: budgets ? (budgets.length ? formatCurrency(budgetLeft) : '—') : null,
            foot: budgets ? (
              budgets.length === 0 ? (
                <Link to="/budgets" className="font-semibold text-white/55 underline-offset-2 hover:text-white hover:underline">Set your first budget</Link>
              ) : budgetsOver > 0 ? (
                <span className="font-bold text-negative">{budgetsOver} over the limit</span>
              ) : (
                <span className="text-white/45">All {budgets.length} on track</span>
              )
            ) : null,
          },
        ].map((tile) => (
          <div key={tile.label} className={`${card} p-4 sm:p-5`}>
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/30">{tile.label}</p>
            {tile.value === null ? <Skeleton className="mt-3 h-8 w-32" /> : <p className="mt-2 text-[20px] font-black tracking-tight text-white tabular-nums sm:text-[28px]">{tile.value}</p>}
            <div className="mt-2 min-h-[18px] text-[12px]">{tile.foot}</div>
          </div>
        ))}
      </section>

      {/* Pacing + budgets */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className={`${card} p-6 xl:col-span-2`}>
          <CardHeader title="Spending pace" to="/insights" linkLabel="Open insights" />
          {analytics ? (
            totals && totals.transactionCount > 0 ? (
              <PacingChart daily={analytics.daily} isCurrentMonth />
            ) : (
              <div className="flex h-56 flex-col items-center justify-center text-center">
                <Sparkles size={20} className="mb-2 text-white/30" />
                <p className="text-[13px] font-bold text-white/70">Nothing spent this month yet</p>
                <p className="mt-1 text-[12px] text-white/35">Your running total and last month's pace will appear here.</p>
              </div>
            )
          ) : (
            <Skeleton className="h-56 w-full" />
          )}
        </div>

        <div className={`${card} p-6`}>
          <CardHeader title="Budgets" to="/budgets" linkLabel="Manage" />
          {budgets === null ? (
            <div className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
          ) : budgets.length === 0 ? (
            <div className="py-8 text-center">
              <PiggyBank size={20} className="mx-auto mb-2 text-white/30" />
              <p className="text-[13px] font-bold text-white/70">No budgets yet</p>
              <p className="mt-1 text-[12px] text-white/35">Set limits for the categories you want to watch.</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {[...budgets].sort((a, b) => b.usagePercentage - a.usagePercentage).slice(0, 5).map((b) => {
                const pct = Math.min(b.usagePercentage, 100);
                const over = b.usagePercentage >= 100;
                const near = b.usagePercentage >= 80;
                return (
                  <li key={b.id}>
                    <div className="mb-1.5 flex items-baseline justify-between text-[12px]">
                      <span className="font-bold text-white/80">{b.category}</span>
                      <span className="tabular-nums text-white/45">
                        {formatCurrency(b.spent)} <span className="text-white/25">/ {formatCurrency(b.limitAmount)}</span>
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/8" role="progressbar" aria-valuenow={Math.round(b.usagePercentage)} aria-valuemin={0} aria-valuemax={100} aria-label={`${b.category} budget`}>
                      <div className={`h-full rounded-full ${over ? 'bg-red-400' : near ? 'bg-amber-300' : 'bg-white/70'}`} style={{ width: `${pct}%` }} />
                    </div>
                    {over && <p className="mt-1 text-[11px] font-bold text-red-300">Over by {formatCurrency(b.spent - b.limitAmount)}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Categories, bills, portfolio */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className={`${card} p-6`}>
          <CardHeader title="Top categories" to="/insights" />
          {!analytics ? (
            <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-7 w-full" />)}</div>
          ) : analytics.categories.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-white/35">Categories appear once you spend this month.</p>
          ) : (
            <ul className="space-y-3">
              {analytics.categories.slice(0, 5).map((c) => (
                <li key={c.category}>
                  <div className="mb-1 flex justify-between text-[12px]">
                    <span className="font-bold text-white/75">{c.category}</span>
                    <span className="tabular-nums text-white/50">{formatCurrency(c.amount)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/6">
                    <div className="h-full rounded-full" style={{ width: `${Math.max(c.share, 2)}%`, background: SPENDING }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={`${card} p-6`}>
          <CardHeader title="Upcoming bills" to="/insights" />
          {!analytics ? (
            <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
          ) : upcoming.length === 0 ? (
            <div className="py-8 text-center">
              <CalendarClock size={20} className="mx-auto mb-2 text-white/30" />
              <p className="text-[13px] font-bold text-white/70">No recurring bills found</p>
              <p className="mt-1 text-[12px] text-white/35">Subscriptions and monthly bills show up after two months of history.</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {upcoming.map((bill) => (
                <li key={bill.merchant} className="flex items-center justify-between py-2.5 first:pt-0">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-white/80">{bill.merchant}</p>
                    <p className="text-[11px] text-white/35">Around {formatDate(bill.next).replace(/, \d{4}$/, '')} · {bill.category}</p>
                  </div>
                  <span className="text-[13px] font-bold tabular-nums text-white/70">{formatCurrency(bill.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={`${card} p-6`}>
          <CardHeader title="Portfolio" to="/portfolio" />
          {holdings === null ? (
            <Skeleton className="h-24 w-full" />
          ) : holdings.length === 0 ? (
            <div className="py-8 text-center">
              <Briefcase size={20} className="mx-auto mb-2 text-white/30" />
              <p className="text-[13px] font-bold text-white/70">No portfolio assets yet</p>
              <Link to="/portfolio" className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-bold text-white/55 hover:text-white">
                <Plus size={13} /> Add a holding
              </Link>
            </div>
          ) : (
            <>
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/30">Market value</p>
              <p className="mb-4 mt-1 text-2xl font-black text-white tabular-nums">{formatCurrency(portfolioValue)}</p>
              <ul className="space-y-2">
                {holdings.slice(0, 3).map((h) => (
                  <li key={h.id} className="flex items-center justify-between text-[12px]">
                    <span>
                      <span className="font-bold text-white/80">{h.symbol}</span> <span className="text-white/35">{h.assetName}</span>
                    </span>
                    <span className="font-semibold tabular-nums text-white/60">{formatCurrency(h.marketValue ?? 0)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      {/* Recent activity */}
      <section className={`${card} overflow-hidden`}>
        <div className="px-6 pt-6">
          <CardHeader title="Recent activity" to="/transactions" />
        </div>
        {recent === null ? (
          <div className="space-y-3 px-6 pb-6">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
        ) : recent.length === 0 ? (
          <div className="px-6 pb-10 pt-4 text-center">
            <p className="text-[14px] font-bold text-white/75">No transactions yet</p>
            <p className="mx-auto mt-1 max-w-sm text-[12px] text-white/35">Import a statement or add a transaction to see your activity here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-white/5">
            {recent.map((tx) => (
              <li key={tx.id} className="flex items-center justify-between gap-4 px-6 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${tx.type === 'INCOME' ? 'bg-emerald-400/10 text-positive' : 'bg-white/5 text-white/45'}`}>
                    {tx.type === 'INCOME' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-white/85">{tx.merchant || tx.description || tx.category}</p>
                    <p className="text-[11px] text-white/35">
                      {formatDate(tx.date)} · {tx.category}
                    </p>
                  </div>
                </div>
                <span className={`text-[13px] font-black tabular-nums ${tx.type === 'INCOME' ? 'text-positive' : 'text-white/80'}`}>
                  {tx.type === 'INCOME' ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
