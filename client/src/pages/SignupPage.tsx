import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isClerkConfigured } from '../lib/clerk';
import ClerkAuthScreen from '../components/auth/ClerkAuthScreen';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Check } from 'lucide-react';
import axios from 'axios';

const signupSchema = z.object({
  name:     z.string().min(2, { message: 'Name must be at least 2 characters' }),
  email:    z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
});
type SignupFormValues = z.infer<typeof signupSchema>;

const PasswordSignupPage = () => {
  const { register: registerAuth } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading]     = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } =
    useForm<SignupFormValues>({ resolver: zodResolver(signupSchema) });

  const getMsg = (err: unknown) => {
    if (!axios.isAxiosError(err)) return 'Failed to create account';
    if (!err.response) return 'Cannot reach the server. Is the backend running on port 5001?';
    return err.response.data?.message || 'Failed to create account';
  };

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true);
    try {
      await registerAuth(data);
      toast.success('Account created! Welcome.');
      navigate('/dashboard');
    } catch (err) { toast.error(getMsg(err)); }
    finally       { setIsLoading(false); }
  };

  const perks = [
    'Free forever plan — no card needed',
    'Unlimited transactions & budgets',
    'AI-powered Money Lab insights',
    'Portfolio & watchlist tracking',
  ];

  return (
    <div className="min-h-screen bg-[#080808] text-white flex overflow-hidden">
      {/* Ambient glow */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -right-1/4 w-[60vw] h-[60vw] rounded-full bg-white/[0.018] blur-[200px]" />
        <div className="absolute -bottom-1/4 -left-1/4 w-[50vw] h-[50vw] rounded-full bg-white/[0.012] blur-[180px]" />
      </div>

      {/* ── Left branding panel ── */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between p-14 border-r border-white/6 relative z-10">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/favicon.png" className="w-8 h-8 rounded-lg object-contain opacity-80" alt="FinTrack Pro" />
          <span className="text-[15px] font-extrabold tracking-tight text-white/90">FinTrack Pro</span>
        </Link>

        <div className="space-y-8">
          <div>
            <h2 className="text-5xl font-black tracking-tighter leading-tight mb-5">
              Start your journey to
              <br />
              <span className="shimmer-text">financial freedom.</span>
            </h2>
            <p className="text-[14px] text-white/40 leading-relaxed max-w-sm">
              Join 50,000 people who have taken control of their finances with FinTrack Pro.
            </p>
          </div>
          <div className="space-y-3.5">
            {perks.map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full border border-white/15 bg-white/5 flex items-center justify-center flex-shrink-0">
                  <Check size={11} className="text-white/60" />
                </div>
                <span className="text-[13px] font-semibold text-white/50">{p}</span>
              </div>
            ))}
          </div>
          {/* Social proof */}
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {['SK','MT','PR','JD'].map((init, i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-white/10 border-2 border-[#080808] text-white font-bold flex items-center justify-center text-[11px]">
                  {init}
                </div>
              ))}
            </div>
            <p className="text-[12px] text-white/35 font-medium">
              <span className="text-white/70 font-bold">50,000+</span> users already tracking
            </p>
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
              <h1 className="text-3xl font-black tracking-tight text-white mb-2">Create your account</h1>
              <p className="text-[13px] text-white/40">
                Already have one?{' '}
                <Link to="/login" className="text-white/70 hover:text-white font-bold transition-colors underline underline-offset-2">
                  Sign in
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-[11px] font-bold text-white/40 mb-2 uppercase tracking-widest">
                  Full name
                </label>
                <input id="name" type="text" autoComplete="name" placeholder="John Doe"
                  className={`input-dark ${errors.name ? 'border-red-500/50' : ''}`}
                  {...register('name')} />
                {errors.name && <p className="mt-1.5 text-[12px] text-red-400/80">{errors.name.message}</p>}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-[11px] font-bold text-white/40 mb-2 uppercase tracking-widest">
                  Email
                </label>
                <input id="email" type="email" autoComplete="email" placeholder="you@example.com"
                  className={`input-dark ${errors.email ? 'border-red-500/50' : ''}`}
                  {...register('email')} />
                {errors.email && <p className="mt-1.5 text-[12px] text-red-400/80">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-[11px] font-bold text-white/40 mb-2 uppercase tracking-widest">
                  Password
                </label>
                <div className="relative">
                  <input id="password" type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password" placeholder="Min. 6 characters"
                    className={`input-dark pr-11 ${errors.password ? 'border-red-500/50' : ''}`}
                    {...register('password')} />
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
                    Creating account…
                  </span>
                ) : 'Create free account'}
              </button>
            </form>

            <p className="mt-6 text-center text-[11px] text-white/20 leading-relaxed">
              By signing up you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// With Clerk configured, Clerk handles sign-in (password rules, resets, email
// verification). Without it, the built-in form below is used.
const SignupPage = () => (isClerkConfigured ? <ClerkAuthScreen mode="sign-up" /> : <PasswordSignupPage />);

export default SignupPage;
