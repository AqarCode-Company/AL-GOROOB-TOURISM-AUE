import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application boundary caught error:', error, errorInfo);
  }

  override render() {
    if (this.state.hasError) {
      let friendly = 'We encountered an unexpected issue loading this view.';
      if (this.state.message.includes('PERMISSION_DENIED') || this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'Access was denied by security rules. Please verify your sign-in account permissions.';
      }
      return (
        <div className="min-h-screen bg-[#F7F4ED] text-[#252B31] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8">
            <h1 className="text-xl font-semibold text-[#10243A] mb-2">Unable to load view</h1>
            <p className="text-sm text-slate-600 mb-6">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#10243A] text-white rounded-lg hover:bg-[#163B55] transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
