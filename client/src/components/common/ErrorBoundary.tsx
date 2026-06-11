import React from 'react';
import { AlertTriangle } from 'lucide-react';

type State = { hasError: boolean; message: string };

class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  componentDidCatch(error: Error) { console.error('[ErrorBoundary]', error); }

  handleReload = () => { localStorage.removeItem('user'); window.location.assign('/login'); };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-3xl border border-white/8 bg-white/[0.03] backdrop-blur-2xl p-10 text-center">
          <div className="w-12 h-12 rounded-2xl border border-white/12 bg-white/5 flex items-center justify-center mx-auto mb-6">
            <AlertTriangle size={22} className="text-white/60" />
          </div>
          <h1 className="text-2xl font-black text-white mb-3">Something went wrong</h1>
          <p className="text-[13px] text-white/40 leading-relaxed mb-6">
            The app hit a recoverable error. Sign in again to continue.
          </p>
          <div className="rounded-2xl bg-white/4 border border-white/7 p-4 mb-7 text-left">
            <p className="text-[11px] font-mono text-white/40 break-words leading-relaxed">{this.state.message}</p>
          </div>
          <button type="button" onClick={this.handleReload}
            className="w-full py-3.5 rounded-xl btn-primary text-[14px] font-bold">
            Return to login
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
