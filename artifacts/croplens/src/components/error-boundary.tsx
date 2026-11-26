import {
  Component,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { RotateCcw, RefreshCw, Home, AlertTriangle } from 'lucide-react';
import { KrishiLogo } from '@/components/krishi-logo';

export interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  FallbackComponent?: ComponentType<ErrorFallbackProps>;
  /** Changing this clears a caught error. Pass the route to recover on navigation. */
  resetKey?: unknown;
}

interface ErrorBoundaryState {
  error: Error | null;
}

function toError(value: unknown): Error {
  if (value instanceof Error) {
    return value;
  }
  if (typeof value === 'string') {
    return new Error(value);
  }
  try {
    return new Error(JSON.stringify(value));
  } catch {
    return new Error(String(value));
  }
}

export function DefaultFallback({ error, resetError }: ErrorFallbackProps) {
  const isDev = Boolean(import.meta.env?.DEV);

  const handleReload = () => {
    try {
      window.location.reload();
    } catch {
      window.location.href = '/';
    }
  };

  const handleResetHome = () => {
    try {
      sessionStorage.clear();
    } catch {
      /* ignore */
    }
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#063b2c] text-white p-4 sm:p-6 font-sans">
      <div className="max-w-md w-full text-center bg-emerald-950/90 border border-emerald-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto mb-4 shadow-lg">
          <KrishiLogo size="lg" showText={false} />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 mb-3">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Application Notice / सूचना</span>
        </div>

        <h1 className="text-2xl font-black text-white tracking-tight mb-1">
          Something went wrong
        </h1>
        <p className="text-emerald-300 text-sm font-medium mb-2">
          कुछ अप्रत्याशित समस्या आई है
        </p>

        <p className="text-emerald-100/80 text-sm leading-relaxed mb-6">
          KRISHI RAKSHAK encountered a temporary rendering issue. Your saved farm data and offline records remain completely safe. Please retry or reload.
        </p>

        {/* Technical Error Information (Development Only) */}
        {isDev && error?.message && (
          <details className="mb-6 text-left bg-black/40 border border-emerald-800/60 rounded-xl p-3">
            <summary className="cursor-pointer text-xs font-mono text-amber-300 hover:text-amber-200">
              Technical Error Details (Dev Only)
            </summary>
            <pre className="mt-2 max-h-36 overflow-x-auto overflow-y-auto text-[11px] text-emerald-200 font-mono whitespace-pre-wrap break-words">
              {error.message}
              {error.stack ? `\n\n${error.stack}` : ''}
            </pre>
          </details>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <button
            type="button"
            onClick={resetError}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-sm shadow-md hover:from-emerald-400 hover:to-teal-300 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry / पुनः प्रयास</span>
          </button>

          <button
            type="button"
            onClick={handleReload}
            className="flex-1 py-3 px-4 rounded-xl bg-emerald-900/80 border border-emerald-700/80 text-emerald-200 font-bold text-sm hover:bg-emerald-800 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload Page</span>
          </button>
        </div>

        <div className="mt-3">
          <button
            type="button"
            onClick={handleResetHome}
            className="text-xs text-emerald-400 hover:text-emerald-200 underline font-semibold flex items-center justify-center gap-1 mx-auto py-1"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Return to Homepage (गृह पृष्ठ)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: toError(error) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error(
      'ErrorBoundary caught an error:',
      toError(error),
      info.componentStack,
    );
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (
      this.state.error !== null &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.resetError();
    }
  }

  resetError = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (error === null) {
      return this.props.children;
    }
    const Fallback = this.props.FallbackComponent ?? DefaultFallback;
    return <Fallback error={error} resetError={this.resetError} />;
  }
}
