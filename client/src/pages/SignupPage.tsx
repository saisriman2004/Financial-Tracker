import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Check } from 'lucide-react';
import axios from 'axios';

const signupSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type SignupFormValues = z.infer<typeof signupSchema>;

const SignupPage = () => {
  const { register: registerUserAuth } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const getSignupMessage = (error: unknown) => {
    if (!axios.isAxiosError(error)) return 'Failed to create account';
    if (!error.response) return 'Cannot reach the API. Make sure the backend is running on port 5001.';
    return error.response.data?.message || 'Failed to create account';
  };

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true);
    try {
      await registerUserAuth(data);
      toast.success('Account created! Welcome to FinTrack Pro.');
      navigate('/dashboard');
    } catch (error: unknown) {
      toast.error(getSignupMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const perks = [
    'Free forever plan — no card needed',
    'Unlimited transactions & budgets',
    'AI-powered Money Lab insights',
    'Portfolio & watchlist tracking',
  ];

  return (
    <div className="min-h-screen bg-[#050508] text-white flex overflow-hidden">

      {/* ── Ambient blobs ─────────────────────────── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[50vw] h-[50vw] max-w-[700px] rounded-full bg-violet-600/10 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[40vw] h-[40vw] max-w-[600px] rounded-full bg-indigo-600/8 blur-[130px]" />
      </div>

      {/* ── Left panel — branding (desktop only) ─── */}
      <div className="hidden lg:flex lg:w-[48%] flex-col justify-between p-14 relative z-10">
        <Link to="/" className="flex items-center gap-3">
          <img src="/favicon.png" className="w-10 h-10 rounded-xl object-contain shadow-lg shadow-indigo-500/20" alt="FinTrack Pro" />
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            FinTrack Pro
          </span>
        </Link>

        <div className="space-y-8">
          <div>
            <h2 className="text-5xl font-black tracking-tighter leading-tight mb-5">
              Start your journey
              <br />
              <span className="shimmer-text">to financial freedom.</span>
            </h2>
            <p className="text-base text-slate-400 font-medium leading-relaxed max-w-sm">
              Join 50,000 people who have taken control of their finances with FinTrack Pro.
            </p>
          </div>

          <div className="space-y-3.5">
            {perks.map((perk, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                  <Check size={12} className="text-indigo-400" />
                </div>
                <span className="text-[14px] font-semibold text-slate-300">{perk}</span>
              </div>
            ))}
          </div>

          {/* Social proof strip */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex -space-x-2">
              {['SK', 'MT', 'PR', 'JD'].map((initials, i) => (
                <div
                  key={i}
                  className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 border-2 border-[#050508] text-white font-bold flex items-center justify-center text-[11px]"
                >
                  {initials}
                </div>
              ))}
            </div>
            <p className="text-[13px] font-semibold text-slate-400">
              <span className="text-white font-black">50,000+</span> people already tracking their wealth
            </p>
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
              <h1 className="text-3xl font-black tracking-tight text-white mb-2">Create your account</h1>
              <p className="text-[14px] text-slate-400 font-medium">
                Already have one?{' '}
                <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors">
                  Sign in
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-[13px] font-bold text-slate-300 mb-2 uppercase tracking-wide">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="John Doe"
                  className={`input-dark ${errors.name ? 'border-rose-500/60' : ''}`}
                  {...register('name')}
                />
                {errors.name && (
                  <p className="mt-1.5 text-[12px] font-semibold text-rose-400">{errors.name.message}</p>
                )}
              </div>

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
                  className={`input-dark ${errors.email ? 'border-rose-500/60' : ''}`}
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
                    autoComplete="new-password"
                    placeholder="Min. 6 characters"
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
                    Creating account…
                  </span>
                ) : (
                  'Create free account'
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-[12px] text-slate-600 font-semibold leading-relaxed">
              By signing up you agree to our{' '}
              <span className="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">Terms of Service</span>{' '}
              and{' '}
              <span className="text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
