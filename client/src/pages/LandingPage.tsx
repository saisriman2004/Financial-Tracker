import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  ArrowUpRight, 
  BarChart3, 
  PiggyBank, 
  Briefcase, 
  ChevronDown, 
  Activity, 
  Sparkles,
  ShieldCheck 
} from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const features = [
    {
      name: 'Track Expenses',
      description: 'Log and categorize transactions in milliseconds to see where every dollar flows.',
      icon: <BarChart3 className="h-6 w-6 text-indigo-500" />,
      tag: 'Real-time'
    },
    {
      name: 'Manage Budgets',
      description: 'Set smart alerts and category limits to stop overspending before it even happens.',
      icon: <ShieldCheck className="h-6 w-6 text-purple-500" />,
      tag: 'Automation'
    },
    {
      name: 'Build Savings',
      description: 'Design progress targets for your future goals and watch your wealth compound.',
      icon: <PiggyBank className="h-6 w-6 text-blue-500" />,
      tag: 'Targets'
    },
    {
      name: 'Monitor Assets',
      description: 'Bring stocks, crypto, and traditional investments together in a centralized view.',
      icon: <Briefcase className="h-6 w-6 text-violet-500" />,
      tag: 'Unified'
    },
  ];

  return (
    <div className="scroll-snap-y bg-[#050505] text-white overflow-x-hidden selection:bg-indigo-500/30">
      {/* Dynamic blurred backdrop nodes */}
      <div className="absolute top-[10%] left-[20%] w-[40vw] h-[40vw] rounded-full bg-indigo-500/10 blur-[150px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[20%] right-[10%] w-[30vw] h-[30vw] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />

      {/* SECTION 1: HERO VIEW (Snapping) */}
      <section className="scroll-snap-section relative px-6 md:px-12 flex flex-col justify-between py-12">
        <header className="flex items-center justify-between w-full max-w-7xl mx-auto z-10">
          <div className="flex items-center gap-3">
            <img src="/favicon.png" className="w-10 h-10 object-contain rounded-xl shadow-lg shadow-indigo-500/10" alt="Logo" />
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              FinTrack Pro
            </span>
          </div>
          <Link
            to="/login"
            className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[14px] font-bold hover:bg-white/10 transition-all duration-200"
          >
            Sign In
          </Link>
        </header>

        <div className="w-full max-w-4xl mx-auto text-center space-y-8 z-10 mt-12 md:mt-24">
          <div className="inline-flex items-center gap-2.5 px-4.5 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-[13px] font-bold text-indigo-400">
            <Sparkles size={14} className="animate-spin" />
            Next-Gen Wealth Management System
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] text-white">
            Take Control of Your <br />
            <span className="gradient-text font-black">Financial Destiny</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base md:text-lg text-gray-400 leading-relaxed font-medium">
            FinTrack Pro combines expense tracking, visual budget planning, and investment monitoring into an elegant glassmorphism cockpit.
          </p>

          <div className="flex items-center justify-center gap-4 pt-4">
            <Link
              to="/signup"
              className="px-7 py-3.5 text-base font-bold rounded-xl gradient-btn text-white shadow-lg shadow-indigo-500/10"
            >
              Get Started for Free
            </Link>
            <Link
              to="/login"
              className="px-7 py-3.5 text-base font-bold rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-1.5"
            >
              Live Demo
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="flex justify-center w-full pb-4 z-10 animate-bounce">
          <ChevronDown size={28} className="text-gray-500" />
        </div>
      </section>

      {/* SECTION 2: FEATURES DISPLAY (Snapping) */}
      <section className="scroll-snap-section px-6 md:px-12 bg-black/60 relative">
        <div className="w-full max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <h2 className="text-[13px] font-bold text-indigo-400 tracking-widest uppercase">Key Capability</h2>
            <h3 className="text-4xl md:text-6xl font-black tracking-tight">Professional-Grade Assets</h3>
            <p className="text-base text-gray-400 leading-relaxed font-semibold">
              Ditch complicated spreadsheets. We provide real-time updates and forecasts inside a unified dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
            {features.map((feature, idx) => (
              <div 
                key={idx}
                className="glass p-7 rounded-3xl border border-white/5 hover:border-indigo-500/20 hover:scale-[1.02] transition-all duration-300 relative group overflow-hidden"
              >
                <div className="absolute -top-12 -right-12 w-24 h-24 rounded-full bg-indigo-500/5 group-hover:bg-indigo-500/10 blur-xl transition-all" />
                <div className="flex items-center justify-between">
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                    {feature.icon}
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full">
                    {feature.tag}
                  </span>
                </div>
                <h4 className="text-lg font-bold mt-6 text-white group-hover:text-indigo-400 transition-colors">
                  {feature.name}
                </h4>
                <p className="text-[14px] text-gray-400 leading-relaxed mt-3 font-medium">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: MONEY LAB / FORECAST SHOWCASE (Snapping) */}
      <section className="scroll-snap-section px-6 md:px-12 bg-[#050505] relative">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-[13px] font-bold text-indigo-400 tracking-widest uppercase">Intelligence Engine</h2>
            <h3 className="text-4xl md:text-6xl font-black leading-tight">
              Predict Spending with <br />
              <span className="gradient-text">Money Lab AI</span>
            </h3>
            <p className="text-base md:text-lg text-gray-400 leading-relaxed font-semibold">
              Get an instant financial forecasting index based on algorithm-analyzed signals. Watch 30-day and 90-day balances dynamically adapt to your transaction pace.
            </p>
            <div className="flex items-center gap-3.5 pt-2">
              <div className="flex -space-x-2">
                <div className="w-9 h-9 rounded-full bg-purple-500/20 border border-[#050505] flex items-center justify-center text-xs font-bold text-purple-400">AI</div>
                <div className="w-9 h-9 rounded-full bg-indigo-500/20 border border-[#050505] flex items-center justify-center text-xs font-bold text-indigo-400">FX</div>
                <div className="w-9 h-9 rounded-full bg-blue-500/20 border border-[#050505] flex items-center justify-center text-xs font-bold text-blue-400">95</div>
              </div>
              <span className="text-sm font-bold text-slate-400">
                Endorsed by professional portfolio managers
              </span>
            </div>
          </div>

          {/* Gorgeous glass forecast display mockup */}
          <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:scale-110 transition-transform" />
            <div className="flex items-center justify-between pb-6 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <Activity size={18} className="text-indigo-400 animate-pulse" />
                <span className="text-sm font-bold text-slate-300">Live Pulse Forecast</span>
              </div>
              <span className="text-[11px] font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/15">
                Active Index
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-6">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold">Financial Weather</p>
                <p className="text-xl font-black text-white mt-1">Sunny Sky</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-[11px] text-slate-400 uppercase tracking-widest font-bold">Stability Score</p>
                <p className="text-xl font-black text-indigo-400 mt-1">95/100</p>
              </div>
            </div>

            <div className="mt-6 p-5 rounded-2xl bg-white/2 border border-white/5 text-[14px] text-slate-300 leading-relaxed font-semibold">
              "Excellent savings multiplier. Keep current trends to achieve retirement targets 4 months ahead of forecast schedule."
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CONCLUDING CTA (Snapping) */}
      <section className="scroll-snap-section px-6 md:px-12 bg-black relative flex flex-col justify-between py-12">
        <div /> {/* spacing balance */}

        <div className="w-full max-w-3xl mx-auto text-center space-y-6 z-10">
          <h2 className="text-5xl md:text-7xl font-black tracking-tight leading-tight">
            Ready to Amplify <br />
            <span className="gradient-text font-black">Your Capital?</span>
          </h2>
          <p className="max-w-xl mx-auto text-base md:text-lg text-gray-400 leading-relaxed font-semibold">
            Gain professional control of expenses, assets, and goals inside the best web application in its class.
          </p>
          <div className="flex items-center justify-center gap-4 pt-6">
            <Link
              to="/signup"
              className="px-8 py-3.5 text-base font-bold rounded-xl gradient-btn text-white shadow-lg shadow-indigo-500/10"
            >
              Get Started for Free
            </Link>
            <Link
              to="/login"
              className="px-8 py-3.5 text-base font-bold rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        <footer className="w-full max-w-7xl mx-auto text-center text-xs text-gray-600 border-t border-white/5 pt-8 z-10 font-semibold">
          &copy; {new Date().getFullYear()} FinTrack Pro. Created with state-of-the-art aesthetics. All rights reserved.
        </footer>
      </section>
    </div>
  );
};

export default LandingPage;
