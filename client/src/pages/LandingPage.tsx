import React, { useState, useEffect, useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  ArrowUpRight,
  BarChart3,
  PiggyBank,
  Briefcase,
  Activity,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Zap,
  Lock,
  Globe,
  FlaskConical,
  Target,
  ArrowDown,
  Check,
  Star,
} from 'lucide-react';

/* ─── Scroll-fade hook ───────────────────────────────── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ─── Animated counter ───────────────────────────────── */
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const { ref, inView } = useInView(0.5);
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1400;
    const step = 16;
    const increment = target / (duration / step);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) { setValue(target); clearInterval(timer); }
      else setValue(Math.floor(start));
    }, step);
    return () => clearInterval(timer);
  }, [inView, target]);
  return <span ref={ref}>{value.toLocaleString()}{suffix}</span>;
}

/* ─── Nav link ───────────────────────────────────────── */
const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a
    href={href}
    className="text-[14px] font-semibold text-slate-300 hover:text-white transition-colors duration-200"
  >
    {children}
  </a>
);

const LandingPage = () => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (user) return <Navigate to="/dashboard" replace />;

  const features = [
    {
      name: 'Smart Expense Tracking',
      description: 'Log and categorize every transaction automatically. Real-time sync keeps your data accurate to the second.',
      icon: <BarChart3 className="h-5 w-5" />,
      tag: 'Real-time',
      color: 'from-indigo-500/20 to-indigo-500/5',
      iconColor: 'text-indigo-400',
      border: 'hover:border-indigo-500/30',
    },
    {
      name: 'Intelligent Budgets',
      description: 'Adaptive spending limits that learn from your patterns and alert you before you overspend.',
      icon: <ShieldCheck className="h-5 w-5" />,
      tag: 'AI-Powered',
      color: 'from-violet-500/20 to-violet-500/5',
      iconColor: 'text-violet-400',
      border: 'hover:border-violet-500/30',
    },
    {
      name: 'Savings Autopilot',
      description: 'Set goals with deadlines. Watch progress compound toward your targets month over month.',
      icon: <PiggyBank className="h-5 w-5" />,
      tag: 'Goals',
      color: 'from-blue-500/20 to-blue-500/5',
      iconColor: 'text-blue-400',
      border: 'hover:border-blue-500/30',
    },
    {
      name: 'Portfolio Command Center',
      description: 'Stocks, crypto, and ETFs unified in one view. Track performance, manage risk, watch your wealth grow.',
      icon: <Briefcase className="h-5 w-5" />,
      tag: 'Unified',
      color: 'from-purple-500/20 to-purple-500/5',
      iconColor: 'text-purple-400',
      border: 'hover:border-purple-500/30',
    },
    {
      name: 'Money Lab Intelligence',
      description: 'AI-powered financial forecasting. Detect hidden leaks, predict future balances, simulate decisions.',
      icon: <FlaskConical className="h-5 w-5" />,
      tag: 'Forecasting',
      color: 'from-pink-500/20 to-pink-500/5',
      iconColor: 'text-pink-400',
      border: 'hover:border-pink-500/30',
    },
    {
      name: 'Advanced Reports',
      description: 'Visual breakdowns by category, time period, and trend. Turn raw data into clear financial stories.',
      icon: <Activity className="h-5 w-5" />,
      tag: 'Analytics',
      color: 'from-cyan-500/20 to-cyan-500/5',
      iconColor: 'text-cyan-400',
      border: 'hover:border-cyan-500/30',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Create your account',
      description: 'Sign up in seconds. No credit card required. Connect your financial goals from day one.',
      icon: <Lock size={20} className="text-indigo-400" />,
    },
    {
      step: '02',
      title: 'Log your finances',
      description: 'Add transactions, set budgets, define savings goals, and link your investment portfolio.',
      icon: <Zap size={20} className="text-violet-400" />,
    },
    {
      step: '03',
      title: 'Get actionable insights',
      description: 'Money Lab analyzes your data and surfaces patterns, leaks, and opportunities you would never see manually.',
      icon: <FlaskConical size={20} className="text-blue-400" />,
    },
    {
      step: '04',
      title: 'Grow your wealth',
      description: 'Follow intelligent recommendations. Hit goals faster. Watch your financial health score rise.',
      icon: <TrendingUp size={20} className="text-emerald-400" />,
    },
  ];

  const testimonials = [
    {
      quote: "FinTrack Pro completely changed how I think about money. The Money Lab forecasts are genuinely eye-opening.",
      name: "Sarah K.",
      role: "Software Engineer",
      avatar: "SK",
    },
    {
      quote: "Finally a finance app that doesn't feel like a spreadsheet. The UI is stunning and the insights are real.",
      name: "Marcus T.",
      role: "Product Manager",
      avatar: "MT",
    },
    {
      quote: "I hit my home-down-payment goal 3 months early. The savings autopilot feature is a game changer.",
      name: "Priya R.",
      role: "Designer",
      avatar: "PR",
    },
  ];

  const stats = [
    { value: 50000, suffix: '+', label: 'Active users' },
    { value: 2, suffix: 'B+', label: 'Transactions tracked', display: '$2B+' },
    { value: 98, suffix: '%', label: 'Satisfaction rate' },
    { value: 4, suffix: '.9★', label: 'Average rating' },
  ];

  /* ─── Section animation wrappers ─── */
  const Section = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
    const { ref, inView } = useInView();
    return (
      <div
        ref={ref}
        className={`transition-all duration-700 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
      >
        {children}
      </div>
    );
  };

  return (
    <div className="bg-[#050508] text-white overflow-x-hidden selection:bg-indigo-500/30 min-h-screen">

      {/* ── Ambient blobs ─────────────────────────────────────── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[-5%] left-[10%] w-[55vw] h-[55vw] max-w-[900px] max-h-[900px] rounded-full bg-indigo-600/8 blur-[160px]" />
        <div className="absolute top-[40%] right-[-5%] w-[40vw] h-[40vw] max-w-[700px] max-h-[700px] rounded-full bg-violet-600/8 blur-[140px]" />
        <div className="absolute bottom-[10%] left-[5%] w-[35vw] h-[35vw] max-w-[600px] max-h-[600px] rounded-full bg-blue-600/6 blur-[120px]" />
      </div>

      {/* ═══════════════════════════════════════════════════════
          NAV
      ═══════════════════════════════════════════════════════ */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'py-3 bg-[#050508]/90 backdrop-blur-xl border-b border-white/5 shadow-2xl shadow-black/50'
            : 'py-5 bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <img
              src="/favicon.png"
              className="w-9 h-9 rounded-xl object-contain shadow-lg shadow-indigo-500/20"
              alt="FinTrack Pro logo"
            />
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              FinTrack Pro
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            <NavLink href="#features">Features</NavLink>
            <NavLink href="#how-it-works">How it works</NavLink>
            <NavLink href="#testimonials">Reviews</NavLink>
          </div>

          {/* CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-[14px] font-bold text-slate-300 hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-xl gradient-btn text-[14px] font-bold text-white"
            >
              Get started free
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={`block h-0.5 bg-current rounded transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
              <span className={`block h-0.5 bg-current rounded transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`block h-0.5 bg-current rounded transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-2.5' : ''}`} />
            </div>
          </button>
        </div>

        {/* Mobile menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            mobileMenuOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="px-6 pb-6 pt-4 flex flex-col gap-4 bg-[#050508]/95 backdrop-blur-xl border-t border-white/5">
            <a href="#features" className="text-[15px] font-semibold text-slate-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#how-it-works" className="text-[15px] font-semibold text-slate-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>How it works</a>
            <a href="#testimonials" className="text-[15px] font-semibold text-slate-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>Reviews</a>
            <hr className="border-white/10" />
            <div className="flex gap-3">
              <Link to="/login" className="flex-1 py-2.5 text-center text-[14px] font-bold rounded-xl bg-white/5 border border-white/10 text-slate-300" onClick={() => setMobileMenuOpen(false)}>Sign in</Link>
              <Link to="/signup" className="flex-1 py-2.5 text-center text-[14px] font-bold rounded-xl gradient-btn text-white" onClick={() => setMobileMenuOpen(false)}>Get started</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ═══════════════════════════════════════════════════════
          HERO
      ═══════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 md:px-10 pt-28 pb-20 text-center">

        {/* Badge */}
        <div className="animate-fade-in inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-[12px] font-bold text-indigo-300 tracking-wide uppercase mb-8">
          <Sparkles size={12} className="animate-pulse" />
          Next-generation personal finance
        </div>

        {/* Headline */}
        <h1 className="animate-fade-in delay-100 max-w-5xl text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[1.05] mb-6">
          Take Control of Your
          <br />
          <span className="shimmer-text">Financial Destiny</span>
        </h1>

        {/* Subheadline */}
        <p className="animate-fade-in delay-200 max-w-2xl text-base md:text-lg text-slate-400 leading-relaxed font-medium mb-10">
          FinTrack Pro combines intelligent expense tracking, adaptive budgets,
          savings goals, and AI-powered forecasting into one elegant platform.
          Know your money. Grow your wealth.
        </p>

        {/* CTAs */}
        <div className="animate-fade-in delay-300 flex flex-col sm:flex-row items-center gap-4 mb-16">
          <Link
            to="/signup"
            className="px-8 py-4 text-base font-bold rounded-2xl gradient-btn text-white w-full sm:w-auto text-center"
          >
            Start for free — no card needed
          </Link>
          <Link
            to="/login"
            className="px-8 py-4 text-base font-bold rounded-2xl bg-white/5 border border-white/12 hover:bg-white/10 hover:border-white/20 transition-all text-slate-200 flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            Try live demo
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Social proof strip */}
        <div className="animate-fade-in delay-400 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[13px] text-slate-500 font-semibold mb-16">
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-indigo-400" />
            No credit card
          </span>
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-indigo-400" />
            Free forever plan
          </span>
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-indigo-400" />
            Cancel anytime
          </span>
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-indigo-400" />
            Bank-level security
          </span>
        </div>

        {/* Hero dashboard preview card */}
        <div className="animate-fade-in delay-500 w-full max-w-4xl mx-auto relative animate-float">
          <div className="glass-dark rounded-3xl border border-white/8 p-6 md:p-8 shadow-2xl shadow-indigo-500/8">
            {/* Fake toolbar */}
            <div className="flex items-center gap-2 mb-6">
              <div className="w-3 h-3 rounded-full bg-rose-500/70" />
              <div className="w-3 h-3 rounded-full bg-amber-500/70" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
              <div className="flex-1 mx-4 h-7 rounded-lg bg-white/5 flex items-center px-3">
                <span className="text-[12px] text-slate-500 font-mono">app.fintrackpro.com/dashboard</span>
              </div>
            </div>

            {/* Dashboard mini preview */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: 'Total Balance', value: '$208,450', trend: '+14.2%', up: true },
                { label: 'Monthly Income', value: '$12,400', trend: '+8.1%', up: true },
                { label: 'Saved this month', value: '$3,200', trend: '+22%', up: true },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white/4 border border-white/6 p-4">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">{stat.label}</p>
                  <p className="text-xl md:text-2xl font-black text-white">{stat.value}</p>
                  <p className={`text-[12px] font-bold mt-1 ${stat.up ? 'text-indigo-400' : 'text-rose-400'}`}>
                    {stat.trend}
                  </p>
                </div>
              ))}
            </div>

            {/* Fake chart bar */}
            <div className="rounded-2xl bg-white/3 border border-white/5 p-5">
              <div className="flex items-end gap-2 h-20">
                {[35, 55, 45, 70, 60, 85, 75, 90, 80, 95, 88, 100].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-sm bg-gradient-to-t from-indigo-500/60 to-indigo-500/20 transition-all"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-3">
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => (
                  <span key={m} className="text-[10px] font-bold text-slate-600">{m}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Floating accent badges */}
          <div className="absolute -top-4 -right-4 glass-dark px-3 py-2 rounded-xl border border-indigo-500/20 hidden md:flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            <span className="text-[11px] font-bold text-indigo-300">Live data sync</span>
          </div>
          <div className="absolute -bottom-4 -left-4 glass-dark px-3 py-2 rounded-xl border border-emerald-500/20 hidden md:flex items-center gap-2">
            <TrendingUp size={12} className="text-emerald-400" />
            <span className="text-[11px] font-bold text-emerald-300">+14.2% portfolio</span>
          </div>
        </div>

        {/* Scroll hint */}
        <a
          href="#stats"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-600 hover:text-slate-400 transition-colors"
          aria-label="Scroll down to learn more"
        >
          <ArrowDown size={22} className="animate-bounce" />
        </a>
      </section>

      {/* ═══════════════════════════════════════════════════════
          STATS BAR
      ═══════════════════════════════════════════════════════ */}
      <section id="stats" className="py-20 px-6 md:px-10 border-y border-white/6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <Section key={i} className="text-center">
              <p className="text-4xl md:text-5xl font-black text-white">
                {stat.display ? stat.display : <Counter target={stat.value} suffix={stat.suffix} />}
              </p>
              <p className="text-[13px] font-semibold text-slate-500 mt-2 uppercase tracking-wider">{stat.label}</p>
            </Section>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          FEATURES
      ═══════════════════════════════════════════════════════ */}
      <section id="features" className="py-28 px-6 md:px-10">
        <div className="max-w-7xl mx-auto">
          <Section className="text-center mb-16">
            <p className="text-[12px] font-bold text-indigo-400 tracking-[0.2em] uppercase mb-4">Everything you need</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-5">
              Professional-grade
              <br />
              <span className="gradient-text">financial tools</span>
            </h2>
            <p className="max-w-xl mx-auto text-base text-slate-400 leading-relaxed font-medium">
              Built for people who are serious about their money. No fluff — just powerful features that move the needle.
            </p>
          </Section>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, idx) => (
              <Section key={idx}>
                <div
                  className={`group relative h-full glass-dark rounded-3xl p-7 border border-white/6 ${feature.border} card-hover overflow-hidden`}
                >
                  {/* Gradient bg */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl`} />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <div className={`p-3 rounded-xl bg-white/5 border border-white/8 ${feature.iconColor}`}>
                        {feature.icon}
                      </div>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] bg-white/4 px-2.5 py-1 rounded-full border border-white/6">
                        {feature.tag}
                      </span>
                    </div>
                    <h3 className="text-[17px] font-bold text-white mb-3 group-hover:text-indigo-200 transition-colors">
                      {feature.name}
                    </h3>
                    <p className="text-[14px] text-slate-400 leading-relaxed font-medium">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </Section>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          MONEY LAB SHOWCASE
      ═══════════════════════════════════════════════════════ */}
      <section className="py-28 px-6 md:px-10 relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-950/10 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left: copy */}
          <Section>
            <p className="text-[12px] font-bold text-indigo-400 tracking-[0.2em] uppercase mb-5">Intelligence Engine</p>
            <h2 className="text-4xl md:text-6xl font-black leading-tight mb-6">
              Predict your finances
              <br />
              with <span className="gradient-text">Money Lab AI</span>
            </h2>
            <p className="text-base md:text-lg text-slate-400 leading-relaxed font-medium mb-8">
              Get real-time forecasts based on your actual spending behavior.
              30-day and 90-day balance projections adapt as you transact.
              Detect hidden recurring leaks. Simulate "what if" financial decisions.
            </p>
            <div className="space-y-4">
              {[
                { icon: <Zap size={16} className="text-indigo-400" />, text: 'Instant financial health score (0–100)' },
                { icon: <Activity size={16} className="text-violet-400" />, text: 'Recurring leak radar & anomaly detection' },
                { icon: <Target size={16} className="text-blue-400" />, text: 'Goal autopilot with monthly funding paths' },
                { icon: <TrendingUp size={16} className="text-emerald-400" />, text: 'Future-self simulator with weekly boost slider' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-[14px] font-semibold text-slate-300">
                  <div className="p-1.5 rounded-lg bg-white/5 border border-white/8 flex-shrink-0">
                    {item.icon}
                  </div>
                  {item.text}
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-btn text-[14px] font-bold text-white"
              >
                Try Money Lab free
                <ChevronRight size={16} />
              </Link>
            </div>
          </Section>

          {/* Right: visual mockup */}
          <Section>
            <div className="glass-dark rounded-3xl border border-white/8 p-7 shadow-2xl shadow-indigo-500/5 relative overflow-hidden">
              <div aria-hidden className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-indigo-500/10 blur-3xl" />

              {/* Header row */}
              <div className="flex items-center justify-between pb-5 border-b border-white/6 mb-6">
                <div className="flex items-center gap-2.5">
                  <Activity size={16} className="text-indigo-400 animate-pulse" />
                  <span className="text-sm font-bold text-slate-200">Live Financial Pulse</span>
                </div>
                <span className="text-[11px] font-bold text-indigo-300 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/15">
                  Active
                </span>
              </div>

              {/* Score cards */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                {[
                  { label: 'Health Score', value: '95/100', color: 'text-indigo-400' },
                  { label: 'Financial Weather', value: '☀️ Sunny', color: 'text-amber-400' },
                  { label: '30-day Balance', value: '$214,200', color: 'text-white' },
                  { label: 'Savings Rate', value: '28%', color: 'text-emerald-400' },
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-white/4 border border-white/6">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1.5">{item.label}</p>
                    <p className={`text-lg font-black ${item.color}`}>{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Signal card */}
              <div className="p-5 rounded-2xl bg-indigo-500/6 border border-indigo-500/15">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={14} className="text-indigo-400" />
                  <span className="text-[11px] font-black text-indigo-400 uppercase tracking-wider">AI Signal</span>
                </div>
                <p className="text-[13px] text-slate-300 leading-relaxed font-semibold">
                  "Excellent savings trajectory. Maintain current trends to reach retirement target 4 months ahead of schedule."
                </p>
              </div>
            </div>
          </Section>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          HOW IT WORKS
      ═══════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-28 px-6 md:px-10 border-t border-white/6">
        <div className="max-w-7xl mx-auto">
          <Section className="text-center mb-16">
            <p className="text-[12px] font-bold text-violet-400 tracking-[0.2em] uppercase mb-4">Simple process</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-5">
              From signup to
              <br />
              <span className="gradient-text-warm">financial clarity</span>
            </h2>
            <p className="max-w-lg mx-auto text-base text-slate-400 leading-relaxed font-medium">
              Up and running in under 5 minutes. No complicated onboarding. No spreadsheets.
            </p>
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <Section key={i} className={`delay-${(i + 1) * 100}`}>
                <div className="relative h-full glass-dark rounded-3xl p-7 border border-white/6 card-hover">
                  {/* Connector line (desktop only) */}
                  {i < steps.length - 1 && (
                    <div aria-hidden className="hidden lg:block absolute top-12 left-[calc(100%+0.75rem)] right-auto w-6 h-px bg-gradient-to-r from-white/15 to-transparent" />
                  )}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/8">
                      {step.icon}
                    </div>
                    <span className="text-3xl font-black text-white/10">{step.step}</span>
                  </div>
                  <h3 className="text-[16px] font-bold text-white mb-3">{step.title}</h3>
                  <p className="text-[13px] text-slate-400 leading-relaxed font-medium">{step.description}</p>
                </div>
              </Section>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          TESTIMONIALS
      ═══════════════════════════════════════════════════════ */}
      <section id="testimonials" className="py-28 px-6 md:px-10">
        <div className="max-w-7xl mx-auto">
          <Section className="text-center mb-16">
            <p className="text-[12px] font-bold text-blue-400 tracking-[0.2em] uppercase mb-4">Real results</p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight">
              Loved by people who
              <br />
              <span className="gradient-text">take money seriously</span>
            </h2>
          </Section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <Section key={i} className={`delay-${i * 200}`}>
                <div className="glass-dark rounded-3xl border border-white/6 p-7 card-hover h-full flex flex-col">
                  <div className="flex mb-4">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} size={14} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-[14px] text-slate-300 leading-relaxed font-medium flex-1 mb-6">
                    "{t.quote}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 text-white font-bold flex items-center justify-center text-[13px] flex-shrink-0">
                      {t.avatar}
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-white">{t.name}</p>
                      <p className="text-[12px] text-slate-500 font-semibold">{t.role}</p>
                    </div>
                  </div>
                </div>
              </Section>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════════════════════ */}
      <section className="py-32 px-6 md:px-10 relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-950/15 to-transparent pointer-events-none" />
        <div aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] rounded-full bg-indigo-600/6 blur-[150px] pointer-events-none" />

        <Section className="relative text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-[12px] font-bold text-indigo-300 tracking-wide uppercase mb-8">
            <Globe size={12} />
            Join 50,000+ users worldwide
          </div>
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight mb-6">
            Ready to amplify
            <br />
            <span className="shimmer-text">your capital?</span>
          </h2>
          <p className="max-w-xl mx-auto text-base md:text-lg text-slate-400 leading-relaxed font-medium mb-10">
            The smartest financial dashboard you will ever use. Free to start.
            Powerful enough to grow with you.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/signup"
              className="px-10 py-4 text-base font-bold rounded-2xl gradient-btn text-white w-full sm:w-auto text-center animate-glow-pulse"
            >
              Get started for free
            </Link>
            <Link
              to="/login"
              className="px-10 py-4 text-base font-bold rounded-2xl bg-white/5 border border-white/12 hover:bg-white/10 transition-all text-slate-200 w-full sm:w-auto text-center"
            >
              Sign in
            </Link>
          </div>
          <p className="mt-6 text-[13px] text-slate-600 font-semibold">
            No credit card required &bull; Free plan forever &bull; Cancel anytime
          </p>
        </Section>
      </section>

      {/* ═══════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════ */}
      <footer className="border-t border-white/6 py-12 px-6 md:px-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/favicon.png" className="w-8 h-8 rounded-xl object-contain" alt="FinTrack Pro" />
            <span className="text-base font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              FinTrack Pro
            </span>
          </Link>
          <div className="flex items-center gap-8">
            <a href="#features" className="text-[13px] font-semibold text-slate-500 hover:text-slate-300 transition-colors">Features</a>
            <a href="#how-it-works" className="text-[13px] font-semibold text-slate-500 hover:text-slate-300 transition-colors">How it works</a>
            <Link to="/login" className="text-[13px] font-semibold text-slate-500 hover:text-slate-300 transition-colors">Sign in</Link>
            <Link to="/signup" className="text-[13px] font-semibold text-slate-500 hover:text-slate-300 transition-colors">Sign up</Link>
          </div>
          <p className="text-[12px] text-slate-600 font-semibold">
            &copy; {new Date().getFullYear()} FinTrack Pro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
