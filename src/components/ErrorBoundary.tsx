import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught app error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060B16] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#0B1528] border border-blue-200/15 p-8 text-center">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#B4C4DE]">
              We ran into a temporary issue loading the page. Refresh to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#060B16] transition hover:bg-blue-50"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
