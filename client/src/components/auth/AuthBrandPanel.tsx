import { Link } from 'react-router-dom';
import { ShieldCheck, Target, TrendingUp } from 'lucide-react';

/** Left-hand branding column shown beside the sign-in and sign-up forms on desktop. */
const AuthBrandPanel = () => (
  <div className="hidden lg:flex lg:w-[46%] flex-col justify-between p-14 border-r border-white/6 relative z-10">
    <Link to="/" className="flex items-center gap-2.5">
      <img src="/favicon.png" className="w-8 h-8 rounded-lg object-contain opacity-80" alt="FinTrack Pro" />
      <span className="text-[15px] font-extrabold tracking-tight text-white/90">FinTrack Pro</span>
    </Link>

    <div className="space-y-8">
      <div>
        <h2 className="text-5xl font-black tracking-tighter leading-tight mb-5">
          Your finances,
          <br />
          <span className="shimmer-text">beautifully clear.</span>
        </h2>
        <p className="text-[14px] text-white/40 leading-relaxed max-w-sm">
          Track every dollar, grow every goal, and predict every outcome in one intelligent dashboard.
        </p>
      </div>
      <div className="space-y-4">
        {[
          { icon: <TrendingUp size={15} />, text: 'Real-time portfolio tracking' },
          { icon: <ShieldCheck size={15} />, text: 'Intelligent budget management' },
          { icon: <Target size={15} />, text: 'AI-powered financial forecasting' },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="p-2 rounded-xl border border-white/10 bg-white/4 text-white/50 flex-shrink-0">
              {item.icon}
            </div>
            <span className="text-[13px] font-semibold text-white/50">{item.text}</span>
          </div>
        ))}
      </div>
    </div>

    <p className="text-[11px] text-white/20">&copy; {new Date().getFullYear()} FinTrack Pro</p>
  </div>
);

export default AuthBrandPanel;
