import { useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { SignIn, SignUp, useAuth as useClerkAuth } from '@clerk/react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import AuthBrandPanel from './AuthBrandPanel';

const DEMO = { email: 'demo@fintrack.com', password: 'password123' };

/** Sign-in / sign-up screen backed by Clerk, with the demo login underneath. */
const ClerkAuthScreen = ({ mode }: { mode: 'sign-in' | 'sign-up' }) => {
  const { user, loading, login, logout, authError } = useAuth();
  const { isSignedIn } = useClerkAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const openDemo = async () => {
    setDemoLoading(true);
    try {
      await login(DEMO);
      toast.success('Welcome to the demo!');
      navigate('/dashboard');
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message || 'Cannot reach the server. Please try again shortly.'
        : 'Could not open the demo account';
      toast.error(message);
    } finally {
      setDemoLoading(false);
    }
  };

  let content: ReactNode;
  if (loading) {
    content = (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-white/60" />
      </div>
    );
  } else if (isSignedIn && authError) {
    // Signed in with Clerk, but our API refused (e.g. unverified email) or is unreachable.
    content = (
      <div className="rounded-3xl border border-red-400/20 bg-red-400/5 p-8 text-center">
        <AlertTriangle className="mx-auto mb-3 text-red-300" size={22} />
        <p className="text-[14px] font-semibold text-white/80">{authError}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="btn-secondary rounded-xl px-4 py-2.5 text-[13px] font-bold">
            Try again
          </button>
          <button type="button" onClick={logout} className="btn-primary rounded-xl px-4 py-2.5 text-[13px] font-bold">
            Sign out
          </button>
        </div>
      </div>
    );
  } else {
    content =
      mode === 'sign-in' ? (
        <SignIn routing="path" path="/login" signUpUrl="/signup" fallbackRedirectUrl="/dashboard" />
      ) : (
        <SignUp routing="path" path="/signup" signInUrl="/login" fallbackRedirectUrl="/dashboard" />
      );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white flex overflow-hidden">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -left-1/4 w-[60vw] h-[60vw] rounded-full bg-white/[0.018] blur-[200px]" />
        <div className="absolute -bottom-1/4 -right-1/4 w-[50vw] h-[50vw] rounded-full bg-white/[0.012] blur-[180px]" />
      </div>

      <AuthBrandPanel />

      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px] animate-fade-in">
          <Link to="/" className="mb-10 flex items-center justify-center gap-2.5 lg:hidden">
            <img src="/favicon.png" className="h-8 w-8 rounded-lg object-contain opacity-80" alt="FinTrack Pro" />
            <span className="text-[15px] font-extrabold text-white/90">FinTrack Pro</span>
          </Link>

          <div className="flex justify-center">{content}</div>

          {!isSignedIn && (
            <div className="mt-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/8" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-white/20">or just look around</span>
                <div className="h-px flex-1 bg-white/8" />
              </div>
              <button
                type="button"
                onClick={openDemo}
                disabled={demoLoading}
                className="btn-secondary flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-[13px] font-bold"
              >
                <Sparkles size={14} className="text-white/50" />
                {demoLoading ? 'Opening demo…' : 'Use demo account'}
              </button>
              <p className="mt-3 text-center text-[11px] text-white/25">Sample data only. Nothing you do there is private.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClerkAuthScreen;
