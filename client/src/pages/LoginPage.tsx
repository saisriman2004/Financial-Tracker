import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Sparkles, Eye, EyeOff, TrendingUp, ShieldCheck, Target } from 'lucide-react';
import axios from 'axios';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const getAuthMessage = (error: unknown) => {
    if (!axios.isAxiosError(error)) return 'Failed to login';
    if (!error.response) return 'Cannot reach the API. Make sure the backend is running on port 5001.';
    return error.response.data?.message || 'Failed to login';
  };

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      await login(data);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error: unknown) {
      toast.error(getAuthMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    const creds = { email: 'demo@fintrack.com', password: 'password123' };
    setValue('email', creds.email);
    setValue('password', creds.password);
    await onSubmit(creds);
  };

  return (
    <div className="min-h-screen bg-[#050508] text-white flex overflow-hidden">

      {/* ── Ambient blobs ─────────────────────────── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] max-w-[700px] rounded-full bg-indigo-600/10 blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40vw] h-[40vw] max-w-[600px] rounded-full bg-violet-600/8 blur-[130px]" />
      </div>

      {/* ── Left panel — branding (desktop only) ─── */}
      <div className="hidden lg:flex lg:w-[48%] flex-col justify-between p-14 relative z-10">
        <Link to="/" className="flex items-center gap-3 group">
          <img src="/favicon.png" className="w-10 h-10 rounded-xl object-contain shadow-lg shadow-indigo-500/20" alt="FinTrack Pro" />
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            FinTrack Pro
          </span>
        </Link>

        <div className="space-y-8">
          <div>
            <h2 className="text-5xl font-black tracking-tighter leading-tight mb-5">
              Your finances,
              <br />
              <span className="shimmer-text">beautifully clear.</span>
            </h2>
            <p className="text-base text-slate-400 font-medium leading-relaxed max-w-sm">
              Track every dollar, grow every goal, and predict every outcome — all in one intelligent dashboard.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: <TrendingUp size={18} className="text-indigo-400" />, text: 'Real-time portfolio tracking' },
              { icon: <ShieldCheck size={18} className="text-violet-400" />, text: 'Intelligent budget management' },
              { icon: <Target size={18} className="text-blue-400" />, text: 'AI-powered financial forecasting' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/5 border border-white/8 flex-shrink-0">{item.icon}</div>
                <span className="text-[14px] font-semibold text-slate-300">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[12px] text-slate-600 font-semibold">
          &copy; {new Date().getFullYear()} FinTrack Pro. All rights reserved.
        </p>
      </div>

      {/* ── Right panel — form ────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-16 relative z-10">
        <div className="w-full max-w-md animate-fade-in">

          {/* Mobile logo */}
          <Link to="/" className="flex lg:hidden items-center gap-2.5 mb-10 justify-center">
            <img src="/favicon.png" className="w-9 h-9 rounded-xl object-contain" alt="FinTrack Pro" />
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              FinTrack Pro
            </span>
          </Link>

          <div className="glass-dark rounded-3xl border border-white/8 p-8 md:p-10 shadow-2xl shadow-black/50">
            <div className="mb-8">
              <h1 className="text-3xl font-black tracking-tight text-white mb-2">Welcome back</h1>
              <p className="text-[14px] text-slate-400 font-medium">
                Don't have an account?{' '}
                <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
                  Sign up free
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-[13px] font-bold text-slate-300 mb-2 uppercase tracking-wide">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={`input-dark ${errors.email ? 'border-rose-500/60 focus:border-rose-500/60 focus:shadow-rose-500/10' : ''}`}
                  {...register('email')}
                />
                {errors.email && (
                  <p className="mt-1.5 text-[12px] font-semibold text-rose-400">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-[13px] font-bold text-slate-300 mb-2 uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className={`input-dark pr-12 ${errors.password ? 'border-rose-500/60' : ''}`}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-[12px] font-semibold text-rose-400">{errors.password.message}</p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl gradient-btn text-[15px] font-bold text-white disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none mt-2"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in…
                  </span>
                ) : (
                  'Sign in'
                )}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-white/8" />
                <span className="text-[12px] font-bold text-slate-600 uppercase tracking-widest">or</span>
                <div className="flex-1 h-px bg-white/8" />
              </div>

              {/* Demo login */}
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/9 hover:border-indigo-500/30 transition-all text-[14px] font-bold text-slate-200 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Sparkles size={15} className="text-indigo-400" />
                Use demo account
              </button>
            </form>

            <p className="mt-5 text-center text-[12px] text-slate-600 font-semibold">
              Demo: demo@fintrack.com / password123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
