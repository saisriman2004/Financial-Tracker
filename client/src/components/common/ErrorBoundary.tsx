import React from 'react';
import { AlertTriangle } from 'lucide-react';

type ErrorBoundaryState = {
  hasError: boolean;
  message: string;
};

class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Something went wrong.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('[ErrorBoundary]', error);
  }

  handleReload = () => {
    localStorage.removeItem('user');
    window.location.assign('/login');
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-[#050508] flex items-center justify-center px-6 py-12">
        {/* Ambient glow */}
        <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[800px] rounded-full bg-rose-600/6 blur-[150px]" />
        </div>

        <div className="relative z-10 w-full max-w-md glass-dark rounded-3xl border border-rose-500/15 p-10 text-center shadow-2xl shadow-black/50">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-6">
            <AlertTriangle size={26} className="text-rose-400" />
          </div>

          <h1 className="text-2xl font-black text-white mb-3">Something went wrong</h1>
          <p className="text-[14px] font-medium text-slate-400 leading-relaxed mb-6">
            The app encountered a recoverable error. This can happen after code changes during hot reload.
            Sign in again to continue.
          </p>

          <div className="rounded-2xl bg-white/4 border border-white/6 p-4 mb-7 text-left">
            <p className="text-[12px] font-mono text-rose-300/80 break-words leading-relaxed">
              {this.state.message}
            </p>
          </div>

          <button
            type="button"
            onClick={this.handleReload}
            className="w-full py-3.5 rounded-xl gradient-btn text-[14px] font-bold text-white"
          >
            Return to login
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
