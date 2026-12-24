import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isClerkConfigured } from '../lib/clerk';
import ClerkAuthScreen from '../components/auth/ClerkAuthScreen';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Sparkles, Eye, EyeOff, TrendingUp, ShieldCheck, Target } from 'lucide-react';
import axios from 'axios';

const loginSchema = z.object({
  email:    z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
});
type LoginFormValues = z.infer<typeof loginSchema>;

const PasswordLoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading]     = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } =
    useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const getMsg = (err: unknown) => {
    if (!axios.isAxiosError(err)) return 'Failed to login';
    if (!err.response) return 'Cannot reach the server. Is the backend running on port 5001?';
    return err.response.data?.message || 'Failed to login';
  };

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      await login(data);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) { toast.error(getMsg(err)); }
    finally       { setIsLoading(false); }
  };

  const handleDemo = async () => {
    const c = { email: 'demo@fintrack.com', password: 'password123' };
    setValue('email', c.email); setValue('password', c.password);
    await onSubmit(c);
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex overflow-hidden">
      {/* Ambient glow */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -left-1/4 w-[60vw] h-[60vw] rounded-full bg-white/[0.018] blur-[200px]" />
        <div className="absolute -bottom-1/4 -right-1/4 w-[50vw] h-[50vw] rounded-full bg-white/[0.012] blur-[180px]" />
      </div>

      {/* ── Left branding panel (desktop) ── */}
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

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-16 relative z-10">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
          <Link to="/" className="flex lg:hidden items-center gap-2.5 mb-10 justify-center">
            <img src="/favicon.png" className="w-8 h-8 rounded-lg object-contain opacity-80" alt="FinTrack Pro" />
            <span className="text-[15px] font-extrabold text-white/90">FinTrack Pro</span>
          </Link>

          <div className="rounded-3xl border border-white/8 bg-white/[0.03] backdrop-blur-2xl p-8 md:p-10">
            <div className="mb-8">
              <h1 className="text-3xl font-black tracking-tight text-white mb-2">Welcome back</h1>
              <p className="text-[13px] text-white/40">
                No account?{' '}
                <Link to="/signup" className="text-white/70 hover:text-white font-bold transition-colors underline underline-offset-2">
                  Sign up free
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-[11px] font-bold text-white/40 mb-2 uppercase tracking-widest">
                  Email
                </label>
                <input
                  id="email" type="email" autoComplete="email"
                  placeholder="you@example.com"
                  className={`input-dark ${errors.email ? 'border-red-500/50' : ''}`}
                  {...register('email')}
                />
                {errors.email && <p className="mt-1.5 text-[12px] text-red-400/80">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-[11px] font-bold text-white/40 mb-2 uppercase tracking-widest">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password" type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password" placeholder="••••••••"
                    className={`input-dark pr-11 ${errors.password ? 'border-red-500/50' : ''}`}
                    {...register('password')}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-[12px] text-red-400/80">{errors.password.message}</p>}
              </div>

              {/* Submit */}
              <button type="submit" disabled={isLoading}
                className="w-full py-3.5 rounded-xl btn-primary text-[14px] font-bold mt-2">
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Signing in…
                  </span>
                ) : 'Sign in'}
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-white/8" />
                <span className="text-[11px] font-bold text-white/20 uppercase tracking-widest">or</span>
                <div className="flex-1 h-px bg-white/8" />
              </div>

              {/* Demo */}
              <button type="button" onClick={handleDemo} disabled={isLoading}
                className="w-full py-3.5 rounded-xl btn-secondary text-[13px] font-bold flex items-center justify-center gap-2">
                <Sparkles size={14} className="text-white/50" />
                Use demo account
              </button>
            </form>

            <p className="mt-5 text-center text-[11px] text-white/20">
              demo@fintrack.com &nbsp;/&nbsp; password123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// With Clerk configured, Clerk handles sign-in (password rules, resets, email
// verification). Without it, the built-in form below is used.
const LoginPage = () => (isClerkConfigured ? <ClerkAuthScreen mode="sign-in" /> : <PasswordLoginPage />);

export default LoginPage;
