import React, { useState, useEffect, useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  ArrowUpRight, BarChart3, PiggyBank, Briefcase, Activity,
  Sparkles, ShieldCheck, ChevronRight, TrendingUp, Zap, Lock,
  Globe, FlaskConical, Target, ArrowDown, Check, Star,
} from 'lucide-react';

/* ── Scroll-reveal hook ─────────────────────────────────────── */
function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ── Animated counter ───────────────────────────────────────── */
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const { ref, inView } = useInView(0.5);
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let cur = 0;
    const inc = target / (1400 / 16);
    const t = setInterval(() => {
      cur += inc;
      if (cur >= target) { setValue(target); clearInterval(t); }
      else setValue(Math.floor(cur));
    }, 16);
    return () => clearInterval(t);
  }, [inView, target]);
  return <span ref={ref}>{value.toLocaleString()}{suffix}</span>;
}

/* ── Section reveal wrapper ─────────────────────────────────── */
function Section({ children, className = '' }: {
  children: React.ReactNode; className?: string; key?: React.Key;
}) {
  const { ref, inView } = useInView();
  return (
    <div ref={ref} className={`transition-all duration-700 ease-out ${
      inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
    } ${className}`}>
      {children}
    </div>
  );
}

/* ── Thin divider ───────────────────────────────────────────── */
const Divider = () => <div className="w-full h-px bg-white/6" />;

/* ═══════════════════════════════════════════════════════════════
   Page component
═══════════════════════════════════════════════════════════════ */
const LandingPage = () => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  if (user) return <Navigate to="/dashboard" replace />;

  /* ── Data ── */
  const features = [
    { name: 'Smart Expense Tracking', desc: 'Log and categorize every transaction in real time. Know exactly where every dollar goes.', icon: <BarChart3 size={18} />, tag: 'Real-time' },
    { name: 'Intelligent Budgets', desc: 'Adaptive monthly limits that surface overspending before it happens.', icon: <ShieldCheck size={18} />, tag: 'Adaptive' },
    { name: 'Savings Autopilot', desc: 'Set targets with deadlines. Watch progress compound month over month.', icon: <PiggyBank size={18} />, tag: 'Goals' },
    { name: 'Portfolio Command', desc: 'Stocks, ETFs, and crypto unified. Track performance, manage risk, grow wealth.', icon: <Briefcase size={18} />, tag: 'Unified' },
    { name: 'Money Lab AI', desc: 'Financial forecasting engine. Detects leaks, predicts balances, simulates decisions.', icon: <FlaskConical size={18} />, tag: 'AI' },
    { name: 'Advanced Reports', desc: 'Visual breakdowns by category and trend. Raw data turned into clear stories.', icon: <Activity size={18} />, tag: 'Analytics' },
  ];

  const steps = [
    { n: '01', title: 'Create account', desc: 'Sign up in seconds. No card required.', icon: <Lock size={18} /> },
    { n: '02', title: 'Log finances', desc: 'Add transactions, budgets, goals, and investments.', icon: <Zap size={18} /> },
    { n: '03', title: 'Get insights', desc: 'Money Lab surfaces patterns and opportunities instantly.', icon: <FlaskConical size={18} /> },
    { n: '04', title: 'Grow wealth', desc: 'Follow recommendations. Hit goals. Watch your score rise.', icon: <TrendingUp size={18} /> },
  ];

  const testimonials = [
    { q: 'FinTrack Pro changed how I think about money. The forecasts are genuinely eye-opening.', name: 'Sarah K.', role: 'Software Engineer', av: 'SK' },
    { q: "Finally a finance app that doesn't feel like a spreadsheet. The design is exceptional.", name: 'Marcus T.', role: 'Product Manager', av: 'MT' },
    { q: 'I hit my down-payment goal 3 months early. The savings autopilot is a game changer.', name: 'Priya R.', role: 'Designer', av: 'PR' },
  ];

  const stats = [
    { val: 50000, suf: '+', label: 'Active users', raw: null },
    { val: 2,     suf: 'B+', label: 'Transactions', raw: '$2B+' },
    { val: 98,    suf: '%', label: 'Satisfaction', raw: null },
    { val: 4,     suf: '.9 / 5', label: 'Average rating', raw: null },
  ];

  return (
    <div className="bg-[#080808] text-white overflow-x-hidden min-h-screen selection:bg-white/15">

      {/* ── Subtle ambient grain / vignette ── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {/* Top-left soft glow */}
        <div className="absolute -top-[20%] -left-[10%] w-[60vw] h-[60vw] max-w-[900px] max-h-[900px] rounded-full bg-white/[0.022] blur-[180px]" />
        {/* Bottom-right soft glow */}
        <div className="absolute -bottom-[20%] -right-[10%] w-[50vw] h-[50vw] max-w-[700px] max-h-[700px] rounded-full bg-white/[0.015] blur-[160px]" />
      </div>

      {/* ══════════════════ NAV ══════════════════ */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'py-3 bg-[#080808]/92 backdrop-blur-2xl border-b border-white/6'
          : 'py-5 bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/favicon.png" className="w-8 h-8 rounded-lg object-contain opacity-90" alt="FinTrack Pro" />
            <span className="text-[15px] font-extrabold tracking-tight text-white">FinTrack Pro</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {['#features','#how-it-works','#testimonials'].map((href, i) => (
              <a key={href} href={href} className="text-[13px] font-semibold text-white/50 hover:text-white transition-colors">
                {['Features','How it works','Reviews'][i]}
              </a>
            ))}
          </div>

          {/* CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="px-4 py-2 text-[13px] font-semibold text-white/50 hover:text-white transition-colors">
              Sign in
            </Link>
            <Link to="/signup" className="px-5 py-2.5 rounded-xl btn-primary text-[13px]">
              Get started
            </Link>
          </div>

          {/* Hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu" aria-expanded={mobileOpen}
          >
            <div className="w-5 h-3.5 flex flex-col justify-between">
              <span className={`block h-px bg-current rounded transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
              <span className={`block h-px bg-current rounded transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''}`} />
              <span className={`block h-px bg-current rounded transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
            </div>
          </button>
        </div>

        {/* Mobile menu */}
        <div className={`md:hidden overflow-hidden transition-all duration-300 ${mobileOpen ? 'max-h-72 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-6 pb-6 pt-4 flex flex-col gap-4 bg-[#080808]/98 border-t border-white/6">
            {[['#features','Features'],['#how-it-works','How it works'],['#testimonials','Reviews']].map(([href,label]) => (
              <a key={href} href={href} className="text-[14px] font-semibold text-white/60 hover:text-white" onClick={() => setMobileOpen(false)}>{label}</a>
            ))}
            <Divider />
            <div className="flex gap-3">
              <Link to="/login"  className="flex-1 py-3 text-center text-[13px] font-semibold rounded-xl btn-secondary" onClick={() => setMobileOpen(false)}>Sign in</Link>
              <Link to="/signup" className="flex-1 py-3 text-center text-[13px] font-bold rounded-xl btn-primary"     onClick={() => setMobileOpen(false)}>Get started</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 md:px-10 pt-28 pb-20 text-center z-10">

        {/* Badge */}
        <div className="animate-fade-in inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/12 bg-white/4 text-[11px] font-bold text-white/60 tracking-[0.12em] uppercase mb-10">
          <Sparkles size={11} className="animate-soft-pulse" />
          Next-generation personal finance
        </div>

        {/* Headline */}
        <h1 className="animate-fade-in delay-100 max-w-5xl text-5xl sm:text-6xl md:text-7xl lg:text-[88px] font-black tracking-tighter leading-[1.04] mb-7">
          Take Control of Your
          <br />
          <span className="shimmer-text">Financial Destiny</span>
        </h1>

        {/* Sub */}
        <p className="animate-fade-in delay-200 max-w-xl text-[15px] md:text-base text-white/45 leading-relaxed font-medium mb-10">
          Intelligent expense tracking, adaptive budgets, savings goals, and
          AI-powered forecasting — unified in one premium dashboard.
        </p>

        {/* CTAs */}
        <div className="animate-fade-in delay-300 flex flex-col sm:flex-row items-center gap-3 mb-14">
          <Link to="/signup" className="px-8 py-4 rounded-2xl btn-primary text-[14px] font-bold w-full sm:w-auto text-center">
            Start for free
          </Link>
          <Link to="/login" className="px-8 py-4 rounded-2xl btn-secondary text-[14px] font-semibold flex items-center justify-center gap-2 w-full sm:w-auto">
            Try demo
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Trust line */}
        <div className="animate-fade-in delay-400 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[12px] text-white/30 font-semibold mb-16">
          {['No credit card','Free forever plan','Cancel anytime','Bank-level security'].map(t => (
            <span key={t} className="flex items-center gap-1.5">
              <Check size={12} className="text-white/50" />
              {t}
            </span>
          ))}
        </div>

        {/* Dashboard mockup */}
        <div className="animate-fade-in delay-500 w-full max-w-4xl mx-auto relative animate-float">
          <div className="glass-dark rounded-3xl border border-white/8 p-6 md:p-8 shadow-2xl">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 mb-6">
              <div className="w-3 h-3 rounded-full bg-white/15" />
              <div className="w-3 h-3 rounded-full bg-white/10" />
              <div className="w-3 h-3 rounded-full bg-white/8"  />
              <div className="flex-1 mx-3 h-7 rounded-lg bg-white/4 border border-white/6 flex items-center px-3">
                <span className="text-[11px] text-white/25 font-mono">app.fintrackpro.com/dashboard</span>
              </div>
            </div>

            {/* Stat row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { l: 'Total Balance',   v: '$208,450', t: '↑ 14.2%' },
                { l: 'Monthly Income',  v: '$12,400',  t: '↑ 8.1%'  },
                { l: 'Saved this month', v: '$3,200',  t: '↑ 22%'   },
              ].map(s => (
                <div key={s.l} className="rounded-2xl bg-white/3 border border-white/6 p-4">
                  <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2">{s.l}</p>
                  <p className="text-xl md:text-2xl font-black text-white">{s.v}</p>
                  <p className="text-[11px] font-bold mt-1 text-white/50">{s.t}</p>
                </div>
              ))}
            </div>

            {/* Fake bar chart — grayscale */}
            <div className="rounded-2xl bg-white/2 border border-white/5 p-5">
              <div className="flex items-end gap-1.5 h-16">
                {[35,55,45,70,60,85,75,90,80,95,88,100].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-sm"
                    style={{
                      height: `${h}%`,
                      background: `rgba(255,255,255,${0.06 + (h / 100) * 0.22})`,
                    }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-2.5">
                {['J','F','M','A','M','J','J','A','S','O','N','D'].map(m => (
                  <span key={m} className="text-[9px] font-bold text-white/20">{m}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Floating labels */}
          <div className="absolute -top-4 -right-3 glass-dark px-3 py-2 rounded-xl border border-white/10 hidden md:flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-white/60 animate-soft-pulse" />
            <span className="text-[11px] font-bold text-white/60">Live sync</span>
          </div>
          <div className="absolute -bottom-4 -left-3 glass-dark px-3 py-2 rounded-xl border border-white/10 hidden md:flex items-center gap-2">
            <TrendingUp size={11} className="text-white/60" />
            <span className="text-[11px] font-bold text-white/60">+14.2% this year</span>
          </div>
        </div>

        {/* Scroll hint */}
        <a href="#stats" aria-label="Scroll down" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/20 hover:text-white/40 transition-colors">
          <ArrowDown size={20} className="animate-bounce" />
        </a>
      </section>

      {/* ══════════════════ STATS ══════════════════ */}
      <section id="stats" className="relative z-10">
        <Divider />
        <div className="py-20 px-6 md:px-10">
          <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
            {stats.map((s, i) => (
              <Section key={i} className="text-center">
                <p className="text-4xl md:text-5xl font-black text-white tracking-tight">
                  {s.raw ? s.raw : <Counter target={s.val} suffix={s.suf} />}
                </p>
                <p className="text-[12px] font-semibold text-white/30 mt-2 uppercase tracking-wider">{s.label}</p>
              </Section>
            ))}
          </div>
        </div>
        <Divider />
      </section>

      {/* ══════════════════ FEATURES ══════════════════ */}
      <section id="features" className="py-28 px-6 md:px-10 relative z-10">
        <div className="max-w-7xl mx-auto">
          <Section className="text-center mb-16">
            <p className="text-[11px] font-bold text-white/35 tracking-[0.25em] uppercase mb-5">Everything you need</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-5">
              Professional-grade
              <br />
              <span className="gradient-text">financial tools</span>
            </h2>
            <p className="max-w-md mx-auto text-[14px] text-white/40 leading-relaxed">
              Built for people who are serious about their money.
            </p>
          </Section>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <Section key={i}>
                <div className="group h-full rounded-2xl border border-white/7 bg-white/[0.025] p-7 card-hover hover:bg-white/[0.045] transition-colors">
                  <div className="flex items-center justify-between mb-6">
                    <div className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-white/70">
                      {f.icon}
                    </div>
                    <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.15em] border border-white/8 px-2.5 py-1 rounded-full">
                      {f.tag}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-bold text-white mb-3 group-hover:text-white/90 transition-colors">
                    {f.name}
                  </h3>
                  <p className="text-[13px] text-white/40 leading-relaxed">{f.desc}</p>
                </div>
              </Section>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ MONEY LAB SHOWCASE ══════════════════ */}
      <section className="py-28 px-6 md:px-10 relative z-10">
        <Divider />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center pt-28">

          <Section>
            <p className="text-[11px] font-bold text-white/30 tracking-[0.25em] uppercase mb-5">Intelligence engine</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-tight mb-6">
              Predict your finances
              <br />
              <span className="gradient-text">with Money Lab</span>
            </h2>
            <p className="text-[14px] text-white/40 leading-relaxed mb-8 max-w-md">
              Real-time forecasts based on your actual behavior.
              30 and 90-day projections. Hidden leak detection.
              "What if" simulations — all in one engine.
            </p>
            <div className="space-y-3.5">
              {[
                { icon: <Zap size={14} />,         text: 'Instant health score (0–100)' },
                { icon: <Activity size={14} />,    text: 'Recurring leak radar & anomaly detection' },
                { icon: <Target size={14} />,      text: 'Goal autopilot with monthly funding paths' },
                { icon: <TrendingUp size={14} />,  text: 'Future-self simulator' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-[13px] font-semibold text-white/55">
                  <div className="p-1.5 rounded-lg border border-white/10 bg-white/4 text-white/50 flex-shrink-0">
                    {item.icon}
                  </div>
                  {item.text}
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Link to="/signup" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl btn-primary text-[13px] font-bold">
                Try Money Lab free
                <ChevronRight size={14} />
              </Link>
            </div>
          </Section>

          {/* Mockup card */}
          <Section>
            <div className="glass-dark rounded-3xl border border-white/8 p-7 relative overflow-hidden">
              <div aria-hidden className="absolute -top-8 -right-8 w-36 h-36 rounded-full bg-white/[0.025] blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between pb-5 border-b border-white/6 mb-6">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-white/50 animate-soft-pulse" />
                  <span className="text-[13px] font-bold text-white/70">Financial Pulse</span>
                </div>
                <span className="text-[10px] font-bold text-white/40 border border-white/12 px-3 py-1 rounded-full uppercase tracking-wide">
                  Live
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { l: 'Health Score',   v: '95 / 100', hi: true  },
                  { l: 'Weather',        v: 'Sunny',    hi: false },
                  { l: '30-day Balance', v: '$214,200', hi: false },
                  { l: 'Savings Rate',   v: '28%',      hi: true  },
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-white/3 border border-white/6">
                    <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold mb-1.5">{item.l}</p>
                    <p className={`text-[17px] font-black ${item.hi ? 'text-white' : 'text-white/60'}`}>{item.v}</p>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/6">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={12} className="text-white/40" />
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">AI signal</span>
                </div>
                <p className="text-[13px] text-white/55 leading-relaxed font-medium">
                  "Excellent savings trajectory. Maintain current trends to reach retirement target 4 months ahead of schedule."
                </p>
              </div>
            </div>
          </Section>
        </div>
        <div className="pt-28"><Divider /></div>
      </section>

      {/* ══════════════════ HOW IT WORKS ══════════════════ */}
      <section id="how-it-works" className="py-28 px-6 md:px-10 relative z-10">
        <div className="max-w-7xl mx-auto">
          <Section className="text-center mb-16">
            <p className="text-[11px] font-bold text-white/30 tracking-[0.25em] uppercase mb-5">Simple process</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-5">
              Signup to clarity
              <br />
              <span className="gradient-text-warm">in four steps</span>
            </h2>
            <p className="max-w-sm mx-auto text-[14px] text-white/40">
              Under 5 minutes. No spreadsheets required.
            </p>
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s, i) => (
              <Section key={i}>
                <div className="h-full rounded-2xl border border-white/7 bg-white/[0.025] p-7 card-hover relative">
                  {i < steps.length - 1 && (
                    <div aria-hidden className="hidden lg:block absolute top-9 left-[calc(100%+0.5rem)] w-4 h-px bg-white/10" />
                  )}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-white/60">
                      {s.icon}
                    </div>
                    <span className="text-3xl font-black text-white/8 select-none">{s.n}</span>
                  </div>
                  <h3 className="text-[15px] font-bold text-white mb-2.5">{s.title}</h3>
                  <p className="text-[13px] text-white/40 leading-relaxed">{s.desc}</p>
                </div>
              </Section>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ TESTIMONIALS ══════════════════ */}
      <section id="testimonials" className="relative z-10">
        <Divider />
        <div className="py-28 px-6 md:px-10">
          <div className="max-w-7xl mx-auto">
            <Section className="text-center mb-16">
              <p className="text-[11px] font-bold text-white/30 tracking-[0.25em] uppercase mb-5">Real results</p>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter">
                Loved by people who
                <br />
                <span className="gradient-text">take money seriously</span>
              </h2>
            </Section>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {testimonials.map((t, i) => (
                <Section key={i}>
                  <div className="h-full rounded-2xl border border-white/7 bg-white/[0.025] p-7 card-hover flex flex-col">
                    <div className="flex gap-0.5 mb-5">
                      {[0,1,2,3,4].map(s => (
                        <Star key={s} size={13} className="text-white/40 fill-white/40" />
                      ))}
                    </div>
                    <p className="text-[14px] text-white/55 leading-relaxed flex-1 mb-6">"{t.q}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-white/10 border border-white/12 text-white font-bold flex items-center justify-center text-[12px] flex-shrink-0">
                        {t.av}
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-white">{t.name}</p>
                        <p className="text-[12px] text-white/35 font-medium">{t.role}</p>
                      </div>
                    </div>
                  </div>
                </Section>
              ))}
            </div>
          </div>
        </div>
        <Divider />
      </section>

      {/* ══════════════════ FINAL CTA ══════════════════ */}
      <section className="py-36 px-6 md:px-10 relative z-10">
        <div aria-hidden className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] rounded-full bg-white/[0.02] blur-[180px]" />
        </div>
        <Section className="relative text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/12 bg-white/4 text-[11px] font-bold text-white/50 tracking-[0.12em] uppercase mb-10">
            <Globe size={11} />
            Join 50,000+ users worldwide
          </div>
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight mb-6">
            Ready to amplify
            <br />
            <span className="shimmer-text">your capital?</span>
          </h2>
          <p className="max-w-md mx-auto text-[14px] text-white/40 leading-relaxed mb-12">
            The most elegant financial dashboard you will ever use.
            Free to start. Powerful enough to grow with you.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/signup" className="px-10 py-4 rounded-2xl btn-primary text-[14px] font-bold w-full sm:w-auto text-center animate-glow-pulse">
              Get started for free
            </Link>
            <Link to="/login" className="px-10 py-4 rounded-2xl btn-secondary text-[14px] font-semibold w-full sm:w-auto text-center">
              Sign in
            </Link>
          </div>
          <p className="mt-7 text-[12px] text-white/20 font-medium">
            No credit card &nbsp;·&nbsp; Free plan forever &nbsp;·&nbsp; Cancel anytime
          </p>
        </Section>
      </section>

      {/* ══════════════════ FOOTER ══════════════════ */}
      <Divider />
      <footer className="py-10 px-6 md:px-10 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/favicon.png" className="w-7 h-7 rounded-lg object-contain opacity-70" alt="FinTrack Pro" />
            <span className="text-[14px] font-extrabold text-white/70">FinTrack Pro</span>
          </Link>
          <div className="flex items-center gap-7">
            {[['#features','Features'],['#how-it-works','How it works'],['#testimonials','Reviews']].map(([h,l]) => (
              <a key={h} href={h} className="text-[12px] font-semibold text-white/30 hover:text-white/60 transition-colors">{l}</a>
            ))}
            <Link to="/login"  className="text-[12px] font-semibold text-white/30 hover:text-white/60 transition-colors">Sign in</Link>
            <Link to="/signup" className="text-[12px] font-semibold text-white/30 hover:text-white/60 transition-colors">Sign up</Link>
          </div>
          <p className="text-[11px] text-white/20 font-medium">
            &copy; {new Date().getFullYear()} FinTrack Pro
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
