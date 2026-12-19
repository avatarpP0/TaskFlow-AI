import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  title?: string;
  body?: string;
  retryLabel?: string;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('TaskFlow AI ErrorBoundary caught:', error, info);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      let readableDetail = '';
      if (this.state.errorMessage.includes('Quota exceeded')) {
        readableDetail = 'Daily Firestore quota exceeded. Quota resets at midnight Pacific.';
      } else if (this.state.errorMessage.startsWith('{')) {
        try {
          const parsed = JSON.parse(this.state.errorMessage) as { error?: string };
          readableDetail = parsed.error ?? '';
        } catch {
          readableDetail = '';
        }
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f7f7f5] px-6">
          <div className="max-w-md w-full bg-white border border-[#e5e5e0] rounded-xl p-8 text-center">
            <h1 className="text-lg font-semibold text-[#1f1f1e]">
              {this.props.title ?? 'Something interrupted this view'}
            </h1>
            <p className="mt-2 text-sm text-[#5c5c57] leading-relaxed">
              {readableDetail ||
                this.props.body ||
                'Reload the workspace to reconnect and continue working safely.'}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1f1f1e] rounded-lg hover:bg-[#333330] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              {this.props.retryLabel ?? 'Reload'}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
