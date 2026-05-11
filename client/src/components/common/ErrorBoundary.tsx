import React from 'react';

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
    console.error(error);
  }

  handleReload = () => {
    localStorage.removeItem('user');
    window.location.assign('/login');
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-gray-50 px-6 py-12">
        <div className="mx-auto max-w-xl rounded-lg border border-gray-100 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">The app hit a recoverable error</h1>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            This can happen after code changes while the development server is hot reloading. Please sign in again and continue.
          </p>
          <p className="mt-4 rounded-lg bg-gray-50 p-3 text-left text-xs text-gray-500">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Return to login
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
