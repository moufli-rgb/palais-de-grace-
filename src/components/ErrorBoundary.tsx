import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application boundary caught error:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-white flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center space-y-5 border border-[#C6A45C]/40 rounded-3xl p-8">
            <h1 className="font-serif text-3xl text-[#145A32]">
              Un instant de patience
            </h1>
            <p className="text-sm text-[#506157] leading-relaxed">
              Une interruption temporaire est survenue. Vous pouvez recharger la page
              pour reprendre votre inscription en toute sérénité.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#145A32] text-white text-sm font-medium hover:bg-[#0E4225] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Recharger la page</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
