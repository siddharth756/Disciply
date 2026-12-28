import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './ui/Button.js';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected application error' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center p-6 text-center">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h1 className="font-display text-xl font-bold text-[var(--ink)]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">{this.state.message}</p>
            <div className="mt-4">
              <Button onClick={() => window.location.reload()}>Reload app</Button>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
