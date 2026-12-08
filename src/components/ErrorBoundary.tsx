import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#20242B] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-white border border-[#E7E4DE] p-10">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C3A477] font-semibold mb-3">
              ERozet Executive Search
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#14243A] mb-3">
              Unable to display this view
            </h1>
            <p className="text-sm text-[#737B86] leading-relaxed mb-6">
              We encountered an unexpected interruption while loading this section. Please reload the
              page or return to the homepage.
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                  window.location.href = '/';
                }}
                className="px-5 py-2.5 bg-[#14243A] text-white text-sm font-medium hover:bg-[#1d3352] transition-colors cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
