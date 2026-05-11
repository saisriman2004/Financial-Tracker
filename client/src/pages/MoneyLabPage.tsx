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

type RecurringLeak = {
  merchant: string;
  category: string;
  cadenceDays: number;
  averageAmount: number;
  yearlyCost: number;
  confidence: string;
  occurrences: number;
};

type Anomaly = {
  id: string;
  description: string;
  category: string;
  amount: number;
  date: string;
  multiplier: number;
};

type BudgetPulse = {
  id: string;
  category: string;
  limitAmount: number;
  spent: number;
  projected: number;
  projectedOverage: number;
  status: string;
};

type OpportunityMove = {
  category: string;
  monthlyAmount: number;
  suggestedCut: number;
  annualImpact: number;
};

type GoalAutopilot = {
  id: string;
  title: string;
  remaining: number;
  monthlyRequired: number;
  monthsLeft: number | null;
  canFundFromTopMove: boolean;
};

type MoneyLabData = {
  healthScore: number;
  weather: string;
  runwayDays: number | null;
  dailyBurnRate: number;
  savingsRate: number;
  forecast: {
    currentBalance: number;
    thirtyDayBalance: number;
    ninetyDayBalance: number;
    averageMonthlyNet: number;
  };
  recurringLeaks: RecurringLeak[];
  anomalies: Anomaly[];
  budgetPulse: BudgetPulse[];
  opportunityMoves: OpportunityMove[];
  goalAutopilot: GoalAutopilot[];
  signals: string[];
};

const StatPill = ({
  label,
  value,
  tone = 'slate',
}: {
  label: string;
  value: string;
  tone?: 'slate' | 'emerald' | 'amber' | 'rose';
}) => {
  const toneClass = {
    slate: 'bg-slate-100 text-slate-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-rose-100 text-rose-700',
  }[tone];

  return (
    <div className={`rounded-lg px-3 py-2 ${toneClass}`}>
      <div className="text-xs font-medium opacity-80">{label}</div>
      <div className="text-sm font-bold">{value}</div>
    </div>
  );
};

const MoneyLabPage = () => {
  const [data, setData] = useState<MoneyLabData | null>(null);
  const [loading, setLoading] = useState(true);
  const [weeklyBoost, setWeeklyBoost] = useState(25);

  useEffect(() => {
    const fetchMoneyLab = async () => {
      try {
        const response = await api.get('/reports/financial-intelligence');
        setData(response.data);
      } catch {
        toast.error('Failed to load Money Lab');
      } finally {
        setLoading(false);
      }
    };

    fetchMoneyLab();
  }, []);

  const forecastData = useMemo(() => {
    if (!data) return [];
    const boostMonthly = weeklyBoost * 4.33;
    return [
      { name: 'Today', balance: data.forecast.currentBalance, withBoost: data.forecast.currentBalance },
      {
        name: '30 days',
        balance: data.forecast.thirtyDayBalance,
        withBoost: data.forecast.thirtyDayBalance + boostMonthly,
      },
      {
        name: '90 days',
        balance: data.forecast.ninetyDayBalance,
        withBoost: data.forecast.ninetyDayBalance + boostMonthly * 3,
      },
      {
        name: '1 year',
        balance: data.forecast.currentBalance + data.forecast.averageMonthlyNet * 12,
        withBoost: data.forecast.currentBalance + (data.forecast.averageMonthlyNet + boostMonthly) * 12,
      },
    ];
  }, [data, weeklyBoost]);

  if (loading) return <div className="p-6">Loading Money Lab...</div>;

  if (!data) {
    return (
      <div className="rounded-lg border border-gray-100 bg-white p-8 text-center text-gray-500">
        Money Lab needs transaction history before it can generate insights.
      </div>
    );
  }

  const runwayLabel = data.runwayDays === null ? 'No burn' : `${data.runwayDays} days`;
  const weatherTone = data.healthScore >= 70 ? 'emerald' : data.healthScore >= 45 ? 'amber' : 'rose';
  const yearlyBoost = weeklyBoost * 52;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Money Lab</h1>
          <p className="mt-1 text-gray-500">
            Personal finance signals that forecast behavior, surface hidden leaks, and turn small choices into visible future impact.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatPill label="Weather" value={data.weather} tone={weatherTone} />
          <StatPill label="Score" value={`${data.healthScore}/100`} tone={weatherTone} />
          <StatPill label="Runway" value={runwayLabel} />
          <StatPill label="Savings" value={`${Math.round(data.savingsRate)}%`} tone={data.savingsRate >= 15 ? 'emerald' : 'amber'} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CloudSun size={18} />
                Financial weather
              </div>
              <h2 className="mt-1 text-lg font-semibold text-gray-900">Future-self simulator</h2>
            </div>
            <div className="rounded-lg bg-slate-900 px-3 py-2 text-right text-white">
              <div className="text-xs text-slate-300">1 year lift</div>
              <div className="text-lg font-bold">{formatCurrency(yearlyBoost)}</div>
            </div>
          </div>

          <div className="mb-5">
            <label htmlFor="weeklyBoost" className="mb-2 block text-sm font-medium text-gray-700">
              Redirect per week: {formatCurrency(weeklyBoost)}
            </label>
            <input
              id="weeklyBoost"
              type="range"
              min="0"
              max="250"
              step="5"
              value={weeklyBoost}
              onChange={(event) => setWeeklyBoost(Number(event.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div className="h-72 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="balance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="withBoost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} width={56} />
                <RechartsTooltip formatter={(value: unknown) => formatCurrency(Number(value || 0))} />
                <Area type="monotone" dataKey="balance" name="Current path" stroke="#0f766e" fill="url(#balance)" strokeWidth={2} />
                <Area type="monotone" dataKey="withBoost" name="With weekly redirect" stroke="#2563eb" fill="url(#withBoost)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Gauge size={18} />
            Signal stream
          </div>
          <div className="mt-5 space-y-4">
            {data.signals.map((signal) => (
              <div key={signal} className="flex gap-3 rounded-lg bg-slate-50 p-4">
                <Lightbulb className="mt-0.5 shrink-0 text-amber-500" size={18} />
                <p className="text-sm leading-6 text-slate-700">{signal}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Repeat2 size={18} />
              Recurring leak radar
            </div>
            <span className="text-xs font-medium text-gray-500">Detected from cadence and amount</span>
          </div>
          <div className="space-y-3">
            {data.recurringLeaks.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-gray-500">No recurring leaks detected yet.</p>
            ) : (
              data.recurringLeaks.map((leak) => (
                <div key={`${leak.merchant}-${leak.category}`} className="rounded-lg border border-gray-100 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{leak.merchant}</h3>
                      <p className="text-sm text-gray-500">
                        {leak.category} every {leak.cadenceDays || 30} days
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">{formatCurrency(leak.yearlyCost)}</div>
                      <div className="text-xs text-gray-500">estimated yearly</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Radar size={18} />
            Anomaly radar
          </div>
          <div className="space-y-3">
            {data.anomalies.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-gray-500">No unusual expense spikes found.</p>
            ) : (
              data.anomalies.map((anomaly) => (
                <div key={anomaly.id} className="flex items-center justify-between gap-4 rounded-lg border border-gray-100 p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="shrink-0 text-amber-500" size={18} />
                    <div>
                      <h3 className="font-semibold text-gray-900">{anomaly.description}</h3>
                      <p className="text-sm text-gray-500">
                        {anomaly.category} spike, {anomaly.multiplier.toFixed(1)}x usual
                      </p>
                    </div>
                  </div>
                  <div className="font-bold text-gray-900">{formatCurrency(anomaly.amount)}</div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <CalendarClock size={18} />
            Budget pulse
          </div>
          <div className="space-y-3">
            {data.budgetPulse.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-gray-500">Create budgets to see projected month-end overages.</p>
            ) : (
              data.budgetPulse.map((budget) => (
                <div key={budget.id} className="rounded-lg border border-gray-100 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{budget.category}</h3>
                    <span className={budget.status === 'At risk' ? 'text-sm font-semibold text-rose-600' : 'text-sm font-semibold text-emerald-600'}>
                      {budget.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    Projected {formatCurrency(budget.projected)} against {formatCurrency(budget.limitAmount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Target size={18} />
            Goal autopilot
          </div>
          <div className="space-y-3">
            {data.goalAutopilot.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-gray-500">Add savings goals to generate funding paths.</p>
            ) : (
              data.goalAutopilot.map((goal) => (
                <div key={goal.id} className="rounded-lg border border-gray-100 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{goal.title}</h3>
                      <p className="text-sm text-gray-500">
                        Needs {formatCurrency(goal.monthlyRequired)} per month
                        {goal.monthsLeft ? ` for ${goal.monthsLeft} months` : ''}
                      </p>
                    </div>
                    {goal.canFundFromTopMove && <ArrowRight className="shrink-0 text-emerald-600" size={20} />}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-emerald-100 bg-emerald-50 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-emerald-950">Best next money move</h2>
            <p className="mt-1 text-sm text-emerald-800">
              Redirecting {formatCurrency(weeklyBoost)} weekly creates {formatCurrency(yearlyBoost)} of annual progress without changing income.
            </p>
          </div>
          {data.opportunityMoves[0] && (
            <div className="rounded-lg bg-white px-4 py-3 shadow-sm">
              <div className="text-xs font-medium text-gray-500">Start with</div>
              <div className="font-bold text-gray-900">
                {data.opportunityMoves[0].category}: {formatCurrency(data.opportunityMoves[0].suggestedCut)} monthly
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MoneyLabPage;
