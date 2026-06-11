import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CloudSun,
  Gauge,
  Lightbulb,
  Radar,
  Repeat2,
  Target,
  FlaskConical,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';

/* ─── Types ─────────────────────────────────────────── */
type RecurringLeak = {
  merchant: string; category: string; cadenceDays: number;
  averageAmount: number; yearlyCost: number; confidence: string; occurrences: number;
};
type Anomaly = {
  id: string; description: string; category: string; amount: number; date: string; multiplier: number;
};
type BudgetPulse = {
  id: string; category: string; limitAmount: number; spent: number; projected: number; projectedOverage: number; status: string;
};
type OpportunityMove = {
  category: string; monthlyAmount: number; suggestedCut: number; annualImpact: number;
};
type GoalAutopilot = {
  id: string; title: string; remaining: number; monthlyRequired: number; monthsLeft: number | null; canFundFromTopMove: boolean;
};
type MoneyLabData = {
  healthScore: number; weather: string; runwayDays: number | null; dailyBurnRate: number;
  savingsRate: number;
  forecast: { currentBalance: number; thirtyDayBalance: number; ninetyDayBalance: number; averageMonthlyNet: number };
  recurringLeaks: RecurringLeak[]; anomalies: Anomaly[]; budgetPulse: BudgetPulse[];
  opportunityMoves: OpportunityMove[]; goalAutopilot: GoalAutopilot[]; signals: string[];
};

/* ─── Shared section card ────────────────────────────── */
const SectionCard = ({
  icon, title, badge, children,
}: {
  icon: React.ReactNode; title: string; badge?: string; children: React.ReactNode;
}) => (
  <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-7 flex flex-col gap-5">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5 text-[14px] font-extrabold text-slate-700 dark:text-slate-300">
        {icon}
        {title}
      </div>
      {badge && (
        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-gray-100/60 dark:bg-white/5 px-2.5 py-1 rounded-full border border-gray-200/50 dark:border-white/6">
          {badge}
        </span>
      )}
    </div>
    {children}
  </div>
);

/* ─── Stat pill ──────────────────────────────────────── */
const StatPill = ({ label, value, tone = 'slate' }: {
  label: string; value: string; tone?: 'slate' | 'emerald' | 'amber' | 'rose' | 'indigo';
}) => {
  const colors = {
    slate:   'bg-gray-100/60 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-gray-200/50 dark:border-white/6',
    emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    amber:   'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    rose:    'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    indigo:  'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20',
  }[tone];

  return (
    <div className={`rounded-xl px-4 py-3 border ${colors}`}>
      <p className="text-[11px] font-bold uppercase tracking-widest opacity-70 mb-1">{label}</p>
      <p className="text-[15px] font-black">{value}</p>
    </div>
  );
};

/* ─── Empty state ────────────────────────────────────── */
const EmptyState = ({ message }: { message: string }) => (
  <div className="rounded-2xl bg-gray-50/60 dark:bg-white/3 border border-gray-200/40 dark:border-white/5 p-5 text-center">
    <p className="text-[13px] font-semibold text-slate-400">{message}</p>
  </div>
);

/* ─── Main page ──────────────────────────────────────── */
const MoneyLabPage = () => {
  const [data, setData] = useState<MoneyLabData | null>(null);
  const [loading, setLoading] = useState(true);
  const [weeklyBoost, setWeeklyBoost] = useState(25);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/reports/financial-intelligence');
        setData(res.data);
      } catch {
        toast.error('Failed to load Money Lab');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const forecastData = useMemo(() => {
    if (!data) return [];
    const boost = weeklyBoost * 4.33;
    return [
      { name: 'Today',  balance: data.forecast.currentBalance,  withBoost: data.forecast.currentBalance },
      { name: '30 days', balance: data.forecast.thirtyDayBalance, withBoost: data.forecast.thirtyDayBalance + boost },
      { name: '90 days', balance: data.forecast.ninetyDayBalance, withBoost: data.forecast.ninetyDayBalance + boost * 3 },
      { name: '1 year',  balance: data.forecast.currentBalance + data.forecast.averageMonthlyNet * 12,
        withBoost: data.forecast.currentBalance + (data.forecast.averageMonthlyNet + boost) * 12 },
    ];
  }, [data, weeklyBoost]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-base font-bold text-slate-400">Analyzing your finances…</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8">
        <div className="glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-12 text-center">
          <FlaskConical size={40} className="text-indigo-400/50 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">Not enough data yet</h3>
          <p className="text-[14px] text-slate-400">Money Lab needs some transaction history to generate insights.</p>
        </div>
      </div>
    );
  }

  const runwayLabel = data.runwayDays === null ? 'No burn' : `${data.runwayDays} days`;
  const weatherTone = data.healthScore >= 70 ? 'emerald' : data.healthScore >= 45 ? 'amber' : 'rose';
  const yearlyBoost = weeklyBoost * 52;

  return (
    <div className="scroll-snap-section p-8 space-y-8 select-none">

      {/* ── Page header + stat pills ──────────────── */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Money Lab</h1>
          <p className="text-base font-semibold text-slate-400 dark:text-slate-500 mt-1.5">
            AI-powered insights that forecast behavior and surface hidden opportunities.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-shrink-0">
          <StatPill label="Weather"  value={data.weather}                           tone={weatherTone} />
          <StatPill label="Score"    value={`${data.healthScore}/100`}              tone={weatherTone} />
          <StatPill label="Runway"   value={runwayLabel}                            />
          <StatPill label="Savings"  value={`${Math.round(data.savingsRate)}%`}     tone={data.savingsRate >= 15 ? 'emerald' : 'amber'} />
        </div>
      </div>

      {/* ── Row 1: forecast + signals ─────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Future-self simulator (2 cols) */}
        <div className="xl:col-span-2 glass rounded-3xl border border-gray-200/60 dark:border-white/5 p-7">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-[13px] font-extrabold text-indigo-500 dark:text-indigo-400 mb-1">
                <CloudSun size={16} />
                Financial weather
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Future-self simulator</h2>
            </div>
            <div className="glass rounded-2xl px-5 py-3 text-right flex-shrink-0 border border-indigo-500/15">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">1-year lift</div>
              <div className="text-2xl font-black text-indigo-500 dark:text-indigo-400">
                {formatCurrency(yearlyBoost)}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="weeklyBoost" className="block text-[13px] font-bold text-slate-600 dark:text-slate-400 mb-3 uppercase tracking-wide">
              Weekly redirect: <span className="text-indigo-500 dark:text-indigo-400 font-extrabold">{formatCurrency(weeklyBoost)}</span>
            </label>
            <input
              id="weeklyBoost"
              type="range"
              min="0"
              max="250"
              step="5"
              value={weeklyBoost}
              onChange={(e) => setWeeklyBoost(Number(e.target.value))}
              className="w-full h-2 accent-indigo-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-bold text-slate-400 mt-1.5">
              <span>$0</span><span>$250/week</span>
            </div>
          </div>

          <div className="h-64 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="mlBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}    />
                  </linearGradient>
                  <linearGradient id="mlBoost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }}
                  tickFormatter={(v) => `$${Number(v) / 1000}k`} width={52} />
                <RechartsTooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.95)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '13px', fontWeight: 'bold' }}
                  formatter={(value: unknown) => [formatCurrency(Number(value || 0))]}
                />
                <Area type="monotone" dataKey="balance"   name="Current path"        stroke="#6366f1" fill="url(#mlBalance)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="withBoost" name="With weekly redirect" stroke="#8b5cf6" fill="url(#mlBoost)"   strokeWidth={2.5} strokeDasharray="5 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Signal stream (1 col) */}
        <SectionCard icon={<Gauge size={16} className="text-indigo-500" />} title="Signal Stream">
          <div className="space-y-3 flex-1">
            {data.signals.length === 0 ? (
              <EmptyState message="No signals yet — add more transactions to generate insights." />
            ) : (
              data.signals.map((signal, i) => (
                <div key={i} className="flex gap-3 rounded-2xl bg-amber-500/6 dark:bg-amber-500/5 border border-amber-500/12 p-4">
                  <Lightbulb size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[13px] font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">{signal}</p>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>

      {/* ── Row 2: 4 analysis cards ───────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recurring leaks */}
        <SectionCard
          icon={<Repeat2 size={16} className="text-violet-500" />}
          title="Recurring Leak Radar"
          badge="Cadence-based"
        >
          <div className="space-y-3">
            {data.recurringLeaks.length === 0 ? (
              <EmptyState message="No recurring leaks detected yet. Keep logging transactions." />
            ) : data.recurringLeaks.map((leak) => (
              <div key={`${leak.merchant}-${leak.category}`} className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-gray-50/60 dark:bg-white/3 border border-gray-200/40 dark:border-white/5">
                <div>
                  <h4 className="text-[14px] font-bold text-slate-900 dark:text-white">{leak.merchant}</h4>
                  <p className="text-[12px] font-semibold text-slate-400">
                    {leak.category} every {leak.cadenceDays || 30} days
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[15px] font-black text-slate-900 dark:text-white">{formatCurrency(leak.yearlyCost)}</p>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">yearly</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Anomaly radar */}
        <SectionCard
          icon={<Radar size={16} className="text-rose-500" />}
          title="Anomaly Radar"
        >
          <div className="space-y-3">
            {data.anomalies.length === 0 ? (
              <EmptyState message="No unusual expense spikes found. Your spending looks consistent." />
            ) : data.anomalies.map((anomaly) => (
              <div key={anomaly.id} className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-gray-50/60 dark:bg-white/3 border border-gray-200/40 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex-shrink-0">
                    <AlertTriangle size={14} className="text-amber-400" />
                  </div>
                  <div>
                    <h4 className="text-[14px] font-bold text-slate-900 dark:text-white">{anomaly.description}</h4>
                    <p className="text-[12px] font-semibold text-slate-400">
                      {anomaly.category} spike — {anomaly.multiplier.toFixed(1)}× usual
                    </p>
                  </div>
                </div>
                <p className="text-[15px] font-black text-slate-900 dark:text-white flex-shrink-0">{formatCurrency(anomaly.amount)}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Budget pulse */}
        <SectionCard
          icon={<CalendarClock size={16} className="text-blue-500" />}
          title="Budget Pulse"
        >
          <div className="space-y-3">
            {data.budgetPulse.length === 0 ? (
              <EmptyState message="Create budgets to see projected month-end overages." />
            ) : data.budgetPulse.map((b) => (
              <div key={b.id} className="p-4 rounded-2xl bg-gray-50/60 dark:bg-white/3 border border-gray-200/40 dark:border-white/5">
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-[14px] font-bold text-slate-900 dark:text-white">{b.category}</h4>
                  <span className={`text-[12px] font-extrabold ${b.status === 'At risk' ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {b.status}
                  </span>
                </div>
                <p className="text-[12px] font-semibold text-slate-400">
                  Projected {formatCurrency(b.projected)} vs {formatCurrency(b.limitAmount)} limit
                </p>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Goal autopilot */}
        <SectionCard
          icon={<Target size={16} className="text-indigo-500" />}
          title="Goal Autopilot"
        >
          <div className="space-y-3">
            {data.goalAutopilot.length === 0 ? (
              <EmptyState message="Add savings goals to see monthly funding paths." />
            ) : data.goalAutopilot.map((goal) => (
              <div key={goal.id} className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-gray-50/60 dark:bg-white/3 border border-gray-200/40 dark:border-white/5">
                <div>
                  <h4 className="text-[14px] font-bold text-slate-900 dark:text-white">{goal.title}</h4>
                  <p className="text-[12px] font-semibold text-slate-400">
                    Needs {formatCurrency(goal.monthlyRequired)}/mo
                    {goal.monthsLeft ? ` for ${goal.monthsLeft} months` : ''}
                  </p>
                </div>
                {goal.canFundFromTopMove && (
                  <div className="p-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex-shrink-0">
                    <ArrowRight size={14} className="text-emerald-500" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* ── Bottom CTA: best next move ────────────── */}
      {data.opportunityMoves[0] && (
        <div className="glass rounded-3xl border border-indigo-500/15 dark:border-indigo-500/20 p-7 relative overflow-hidden">
          <div aria-hidden className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-indigo-500/8 blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
                Your best next money move
              </h2>
              <p className="text-[14px] font-semibold text-slate-500 dark:text-slate-400 max-w-lg">
                Redirecting {formatCurrency(weeklyBoost)} per week creates{' '}
                <span className="text-indigo-500 dark:text-indigo-400 font-extrabold">{formatCurrency(yearlyBoost)}</span>{' '}
                of annual progress — without changing your income.
              </p>
            </div>
            <div className="glass rounded-2xl px-6 py-4 border border-indigo-500/15 flex-shrink-0">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Start with</p>
              <p className="text-[15px] font-extrabold text-slate-900 dark:text-white">
                {data.opportunityMoves[0].category}: {formatCurrency(data.opportunityMoves[0].suggestedCut)}/mo
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoneyLabPage;
