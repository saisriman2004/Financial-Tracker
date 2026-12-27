import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { errorMessage, financeApi } from '../services/financeApi';
import type { MonthlyAnalytics, MonthlyInsights } from '../types/finance';
import MonthPicker from '../components/insights/MonthPicker';
import InsightPanel from '../components/insights/InsightPanel';
import CategoryBreakdown from '../components/insights/CategoryBreakdown';
import PacingChart from '../components/insights/PacingChart';
import TrendChart from '../components/insights/TrendChart';
import CategoryDrawer from '../components/insights/CategoryDrawer';
import { RecurringCharges, TopMerchants } from '../components/insights/MerchantLists';
import { money, monthLabel } from '../components/insights/chartTheme';
import { currentMonthKey } from '../utils/formatDate';

const currentMonth = () => currentMonthKey();

const Tile: React.FC<{ label: string; value: string; change?: number | null; goodWhenUp?: boolean; hint?: string }> = ({
  label, value, change, goodWhenUp = false, hint,
}) => {
  const up = (change ?? 0) > 0;
  const good = change === null || change === undefined ? null : up === goodWhenUp;
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-5">
      <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-white/30">{label}</p>
      <p className="text-2xl font-black tracking-tight text-white tabular-nums">{value}</p>
      <div className="mt-2 h-4 text-[12px] font-bold">
        {change === 0 ? (
          <span className="font-semibold text-white/35">No change vs last month</span>
        ) : change !== null && change !== undefined ? (
          <span className={`inline-flex items-center gap-1 ${good ? 'text-emerald-300/80' : 'text-amber-300/80'}`}>
            {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {Math.abs(change).toFixed(0)}% <span className="font-semibold text-white/25">vs last month</span>
          </span>
        ) : (
          <span className="font-semibold text-white/25">{hint}</span>
        )}
      </div>
    </div>
  );
};

const Card: React.FC<{ title?: string; subtitle?: string; children: React.ReactNode; className?: string }> = ({ title, subtitle, children, className = '' }) => (
  <div className={`rounded-2xl border border-white/7 bg-white/[0.025] p-6 ${className}`}>
    {title && (
      <div className="mb-4">
        <h3 className="text-[14px] font-bold text-white/80">{title}</h3>
        {subtitle && <p className="text-[11px] text-white/30">{subtitle}</p>}
      </div>
    )}
    {children}
  </div>
);

const InsightsPage = () => {
  const [month, setMonth] = useState(currentMonth);
  const [months, setMonths] = useState<string[]>([]);
  const [analytics, setAnalytics] = useState<MonthlyAnalytics | null>(null);
  const [insights, setInsights] = useState<MonthlyInsights | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [drawerCategory, setDrawerCategory] = useState<string | null>(null);

  // Start on the newest month that has data.
  useEffect(() => {
    financeApi.months().then((list) => {
      setMonths(list);
      if (list.length && !list.includes(currentMonth())) setMonth(list[0]);
    }).catch(() => { /* empty state handles it */ });
  }, []);

  useEffect(() => {
    let active = true;
    financeApi.monthly(month)
      .then((data) => { if (active) setAnalytics(data); })
      .catch((error) => toast.error(errorMessage(error, 'Failed to load analytics')));
    financeApi.insights(month)
      .then((data) => { if (active) setInsights(data); })
      .catch(() => { if (active) setInsights(null); })
      .finally(() => { if (active) setInsightsLoading(false); });
    return () => { active = false; };
  }, [month]);

  const changeMonth = (next: string) => {
    setInsightsLoading(true);
    setInsights(null);
    setMonth(next);
  };

  const refreshInsights = useCallback(async () => {
    setInsightsLoading(true);
    try {
      setInsights(await financeApi.insights(month, true));
    } catch (error) {
      toast.error(errorMessage(error, 'Could not refresh insights'));
    } finally {
      setInsightsLoading(false);
    }
  }, [month]);

  const loading = !analytics || analytics.month !== month;
  const empty = !loading && analytics.totals.transactionCount === 0 && months.length === 0;

  return (
    <div className="p-8 space-y-6 select-none">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Spending Insights</h1>
          <p className="mt-1.5 text-[14px] font-medium text-white/35">Where your money went in {monthLabel(month)}, and how it compares.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/import" className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2.5 text-[12px] font-bold text-white/55 hover:bg-white/5 hover:text-white/80">
            <Upload size={13} /> Import statement
          </Link>
          <MonthPicker month={month} months={months} onChange={changeMonth} />
        </div>
      </div>

      {empty ? (
        <Card>
          <div className="py-12 text-center">
            <h2 className="text-lg font-extrabold text-white">No transactions yet</h2>
            <p className="mx-auto mt-2 max-w-md text-[13px] text-white/40">Import a bank or credit card statement and your categorized dashboard will appear here.</p>
            <Link to="/import" className="mt-5 inline-flex items-center gap-2 rounded-xl btn-primary px-5 py-2.5 text-[13px] font-bold">
              <Upload size={14} /> Import your first statement
            </Link>
          </div>
        </Card>
      ) : loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/[0.03]" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Tile label="Spent" value={money(analytics.totals.expenses)} change={analytics.changeVsPrevious.expenses} hint="No prior month" />
            <Tile label="Income" value={money(analytics.totals.income)} change={analytics.changeVsPrevious.income} goodWhenUp hint="No prior month" />
            <Tile label="Net saved" value={money(analytics.totals.net)} hint={`${analytics.totals.transactionCount} transactions`} />
            <Tile
              label="Savings rate"
              value={analytics.totals.savingsRate === null ? '—' : `${analytics.totals.savingsRate.toFixed(0)}%`}
              hint={analytics.totals.savingsRate === null ? 'No income recorded' : 'of income kept'}
            />
          </div>

          <InsightPanel insights={insights} loading={insightsLoading} onRefresh={refreshInsights} onCategoryClick={setDrawerCategory} />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
            <Card title="Spending by category" subtitle="Click a category to see its transactions. Transfers excluded." className="xl:col-span-3">
              <CategoryBreakdown categories={analytics.categories} selected={drawerCategory} onSelect={setDrawerCategory} />
            </Card>
            <Card title="Spending pace" subtitle="Cumulative spending by day of month" className="xl:col-span-2">
              <PacingChart daily={analytics.daily} isCurrentMonth={month === currentMonth()} />
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <Card title="Last 6 months" subtitle="Click a month to open it">
              <TrendChart trend={analytics.trend} selectedMonth={month} onSelectMonth={changeMonth} />
            </Card>
            <Card><TopMerchants merchants={analytics.topMerchants} /></Card>
            <Card><RecurringCharges recurring={analytics.recurring} /></Card>
          </div>
        </>
      )}

      <CategoryDrawer month={month} category={drawerCategory} onClose={() => setDrawerCategory(null)} />
    </div>
  );
};

export default InsightsPage;
