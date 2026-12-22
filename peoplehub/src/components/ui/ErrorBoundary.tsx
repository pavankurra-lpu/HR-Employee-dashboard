import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Primitives';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
          <div className="card-surface max-w-md p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-ink">Something went wrong</h2>
            <p className="mt-2 text-sm text-ink-secondary">{this.state.message}</p>
            <Button className="mt-5" onClick={() => window.location.reload()}>
              <RotateCcw className="h-4 w-4" />
              Reload PeopleHub
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
