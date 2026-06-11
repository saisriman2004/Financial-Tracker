import React, { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { AlertTriangle, ArrowRight, CalendarClock, CloudSun, Gauge, Lightbulb, Radar, Repeat2, Target, FlaskConical } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts';
import toast from 'react-hot-toast';

type RecurringLeak  = { merchant:string; category:string; cadenceDays:number; averageAmount:number; yearlyCost:number; confidence:string; occurrences:number };
type Anomaly        = { id:string; description:string; category:string; amount:number; date:string; multiplier:number };
type BudgetPulse    = { id:string; category:string; limitAmount:number; spent:number; projected:number; projectedOverage:number; status:string };
type OpportunityMove = { category:string; monthlyAmount:number; suggestedCut:number; annualImpact:number };
type GoalAutopilot  = { id:string; title:string; remaining:number; monthlyRequired:number; monthsLeft:number|null; canFundFromTopMove:boolean };
type MLData = { healthScore:number; weather:string; runwayDays:number|null; dailyBurnRate:number; savingsRate:number;
  forecast:{currentBalance:number;thirtyDayBalance:number;ninetyDayBalance:number;averageMonthlyNet:number};
  recurringLeaks:RecurringLeak[]; anomalies:Anomaly[]; budgetPulse:BudgetPulse[];
  opportunityMoves:OpportunityMove[]; goalAutopilot:GoalAutopilot[]; signals:string[] };

const tooltipStyle = { background:'rgba(8,8,8,0.97)', border:'1px solid rgba(255,255,255,0.10)', borderRadius:'12px', color:'#fff', fontSize:'12px', fontWeight:700 };
const rowCls = 'flex items-center justify-between gap-4 p-4 rounded-xl bg-white/3 border border-white/6';

const Pill = ({ label, value, hi }: { label:string; value:string; hi?:boolean }) => (
  <div className="rounded-xl bg-white/3 border border-white/6 px-4 py-3">
    <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-[14px] font-black ${hi ? 'text-white/80' : 'text-white/50'}`}>{value}</p>
  </div>
);

const Card = ({ icon, title, badge, children }: { icon:React.ReactNode; title:string; badge?:string; children:React.ReactNode }) => (
  <div className="rounded-2xl border border-white/7 bg-white/[0.025] p-6 flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-[13px] font-bold text-white/60">{icon}{title}</div>
      {badge && <span className="text-[10px] font-bold text-white/25 border border-white/8 px-2.5 py-1 rounded-full uppercase tracking-wide">{badge}</span>}
    </div>
    {children}
  </div>
);

const Empty = ({ msg }: { msg:string }) => (
  <div className="rounded-xl bg-white/2 border border-white/5 p-4 text-center">
    <p className="text-[12px] font-semibold text-white/25">{msg}</p>
  </div>
);

const MoneyLabPage = () => {
  const [data, setData]       = useState<MLData|null>(null);
  const [loading, setLoading] = useState(true);
  const [boost, setBoost]     = useState(25);

  useEffect(() => {
    const fetch = async () => {
      try { const r = await api.get('/reports/financial-intelligence'); setData(r.data); }
      catch { toast.error('Failed to load Money Lab'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const forecastData = useMemo(() => {
    if (!data) return [];
    const b = boost * 4.33;
    return [
      { name:'Today',   balance:data.forecast.currentBalance,  withBoost:data.forecast.currentBalance },
      { name:'30 days', balance:data.forecast.thirtyDayBalance, withBoost:data.forecast.thirtyDayBalance + b },
      { name:'90 days', balance:data.forecast.ninetyDayBalance, withBoost:data.forecast.ninetyDayBalance + b*3 },
      { name:'1 year',  balance:data.forecast.currentBalance + data.forecast.averageMonthlyNet*12,
        withBoost:data.forecast.currentBalance + (data.forecast.averageMonthlyNet + b)*12 },
    ];
  }, [data, boost]);

  if (loading) return (
    <div className="flex justify-center items-center h-screen">
      <div className="w-10 h-10 border-2 border-white/15 border-t-white/60 rounded-full animate-spin" />
    </div>
  );

  if (!data) return (
    <div className="p-8">
      <div className="rounded-2xl border border-white/7 bg-white/[0.02] p-12 text-center">
        <div className="w-14 h-14 rounded-2xl border border-white/10 bg-white/4 flex items-center justify-center mx-auto mb-5"><FlaskConical size={24} className="text-white/30" /></div>
        <p className="text-[15px] font-bold text-white/50 mb-1">Not enough data</p>
        <p className="text-[13px] text-white/25">Add some transactions for Money Lab to generate insights.</p>
      </div>
    </div>
  );

  const runway = data.runwayDays === null ? 'No burn' : `${data.runwayDays}d`;
  const yearBoost = boost * 52;

  return (
    <div className="p-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Money Lab</h1>
          <p className="text-[14px] font-medium text-white/35 mt-1.5">AI signals that forecast behavior and surface hidden opportunities.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-shrink-0">
          <Pill label="Weather"  value={data.weather}                  hi />
          <Pill label="Score"    value={`${data.healthScore}/100`}     hi />
          <Pill label="Runway"   value={runway}                            />
          <Pill label="Savings"  value={`${Math.round(data.savingsRate)}%`} />
        </div>
      </div>

      {/* Forecast + signals */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Simulator */}
        <div className="xl:col-span-2 rounded-2xl border border-white/7 bg-white/[0.025] p-7">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-[12px] font-bold text-white/40 mb-1"><CloudSun size={14} />Financial weather</div>
              <h2 className="text-[18px] font-extrabold text-white">Future-self simulator</h2>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/4 px-5 py-3 text-right flex-shrink-0">
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-1">1-year lift</p>
              <p className="text-2xl font-black text-white/80">{formatCurrency(yearBoost)}</p>
            </div>
          </div>
          <div className="mb-6">
            <label htmlFor="boost" className="block text-[12px] font-bold text-white/35 mb-3 uppercase tracking-widest">
              Weekly redirect: <span className="text-white/70">{formatCurrency(boost)}</span>
            </label>
            <input id="boost" type="range" min="0" max="250" step="5" value={boost}
              onChange={e => setBoost(Number(e.target.value))}
              className="w-full h-1.5 accent-white/70 cursor-pointer" />
            <div className="flex justify-between text-[10px] font-bold text-white/20 mt-1.5"><span>$0</span><span>$250/wk</span></div>
          </div>
          <div className="h-56 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData} margin={{ top:10, right:10, left:0, bottom:0 }}>
                <defs>
                  <linearGradient id="mlCur" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ffffff" stopOpacity={0.12}/><stop offset="95%" stopColor="#ffffff" stopOpacity={0}/></linearGradient>
                  <linearGradient id="mlBst" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ffffff" stopOpacity={0.07}/><stop offset="95%" stopColor="#ffffff" stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill:'rgba(255,255,255,0.25)', fontSize:11, fontWeight:700 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill:'rgba(255,255,255,0.25)', fontSize:11, fontWeight:700 }} tickFormatter={v=>`$${Number(v)/1000}k`} width={50} />
                <RTooltip contentStyle={tooltipStyle} formatter={(v:unknown)=>[formatCurrency(Number(v||0))]} />
                <Area type="monotone" dataKey="balance"   name="Current path"        stroke="rgba(255,255,255,0.50)" fill="url(#mlCur)" strokeWidth={2} />
                <Area type="monotone" dataKey="withBoost" name="With weekly redirect" stroke="rgba(255,255,255,0.30)" fill="url(#mlBst)" strokeWidth={2} strokeDasharray="5 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Signals */}
        <Card icon={<Gauge size={15} className="text-white/40" />} title="Signal Stream">
          <div className="space-y-3">
            {data.signals.length === 0
              ? <Empty msg="No signals yet — add more transactions." />
              : data.signals.map((s,i) => (
                <div key={i} className="flex gap-3 rounded-xl bg-white/3 border border-white/6 p-4">
                  <Lightbulb size={14} className="text-white/40 flex-shrink-0 mt-0.5" />
                  <p className="text-[12px] font-semibold text-white/50 leading-relaxed">{s}</p>
                </div>
              ))}
          </div>
        </Card>
      </div>

      {/* Analysis grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card icon={<Repeat2 size={15} className="text-white/40" />} title="Recurring Leak Radar" badge="cadence">
          <div className="space-y-3">
            {data.recurringLeaks.length === 0 ? <Empty msg="No recurring leaks detected." /> :
              data.recurringLeaks.map(l => (
                <div key={`${l.merchant}-${l.category}`} className={rowCls}>
                  <div><h4 className="text-[13px] font-bold text-white/70">{l.merchant}</h4><p className="text-[11px] text-white/30">{l.category} every {l.cadenceDays||30} days</p></div>
                  <div className="text-right flex-shrink-0"><p className="text-[14px] font-black text-white/70">{formatCurrency(l.yearlyCost)}</p><p className="text-[10px] font-bold text-white/25">yearly</p></div>
                </div>
              ))}
          </div>
        </Card>
        <Card icon={<Radar size={15} className="text-white/40" />} title="Anomaly Radar">
          <div className="space-y-3">
            {data.anomalies.length === 0 ? <Empty msg="No unusual spikes found." /> :
              data.anomalies.map(a => (
                <div key={a.id} className={rowCls}>
                  <div className="flex items-center gap-3"><div className="p-2 rounded-xl border border-white/10 bg-white/4"><AlertTriangle size={13} className="text-white/40" /></div><div><h4 className="text-[13px] font-bold text-white/70">{a.description}</h4><p className="text-[11px] text-white/30">{a.category}, {a.multiplier.toFixed(1)}× usual</p></div></div>
                  <p className="text-[14px] font-black text-white/70 flex-shrink-0">{formatCurrency(a.amount)}</p>
                </div>
              ))}
          </div>
        </Card>
        <Card icon={<CalendarClock size={15} className="text-white/40" />} title="Budget Pulse">
          <div className="space-y-3">
            {data.budgetPulse.length === 0 ? <Empty msg="Create budgets to see projected overages." /> :
              data.budgetPulse.map(b => (
                <div key={b.id} className={rowCls}>
                  <div><h4 className="text-[13px] font-bold text-white/70">{b.category}</h4><p className="text-[11px] text-white/30">Projected {formatCurrency(b.projected)} vs {formatCurrency(b.limitAmount)}</p></div>
                  <span className={`text-[12px] font-extrabold flex-shrink-0 ${b.status==='At risk'?'text-white/50':'text-white/35'}`}>{b.status}</span>
                </div>
              ))}
          </div>
        </Card>
        <Card icon={<Target size={15} className="text-white/40" />} title="Goal Autopilot">
          <div className="space-y-3">
            {data.goalAutopilot.length === 0 ? <Empty msg="Add goals to generate funding paths." /> :
              data.goalAutopilot.map(g => (
                <div key={g.id} className={rowCls}>
                  <div><h4 className="text-[13px] font-bold text-white/70">{g.title}</h4><p className="text-[11px] text-white/30">Needs {formatCurrency(g.monthlyRequired)}/mo{g.monthsLeft?` for ${g.monthsLeft} months`:''}</p></div>
                  {g.canFundFromTopMove && <div className="p-1.5 rounded-lg border border-white/10 bg-white/4 flex-shrink-0"><ArrowRight size={13} className="text-white/40" /></div>}
                </div>
              ))}
          </div>
        </Card>
      </div>

      {/* Best next move */}
      {data.opportunityMoves[0] && (
        <div className="rounded-2xl border border-white/10 bg-white/3 p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-[17px] font-extrabold text-white mb-2">Best next money move</h2>
            <p className="text-[13px] text-white/40 max-w-md">
              Redirecting {formatCurrency(boost)}/week creates <span className="text-white/70 font-bold">{formatCurrency(yearBoost)}</span> annually — without changing your income.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/4 px-5 py-4 flex-shrink-0">
            <p className="text-[10px] font-bold text-white/25 uppercase tracking-widest mb-1.5">Start with</p>
            <p className="text-[14px] font-extrabold text-white/75">{data.opportunityMoves[0].category}: {formatCurrency(data.opportunityMoves[0].suggestedCut)}/mo</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoneyLabPage;
