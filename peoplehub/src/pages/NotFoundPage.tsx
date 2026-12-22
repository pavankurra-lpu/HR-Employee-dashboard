import React from 'react';
import { ArrowLeft, SearchX } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Button } from '../components/ui/Primitives';

export const NotFoundPage: React.FC = () => {
  const { isAuthenticated, role, setActiveRoute } = useAppStore();

  const handleGoHome = () => {
    const target = isAuthenticated ? (role === 'hr' ? 'overview' : 'home') : 'login';
    window.location.hash = `#/${target}`;
    if (isAuthenticated) {
      setActiveRoute(role === 'hr' ? 'overview' : 'home');
    }
  };

  return (
    <div className="min-h-[70vh] w-full flex flex-col items-center justify-center px-6 py-16 text-center bg-canvas">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-muted text-ink-secondary mb-5">
        <SearchX className="h-6 w-6" />
      </div>
      <h1 className="text-4xl font-bold text-ink tabular-nums">404</h1>
      <h2 className="mt-2 text-xl font-semibold text-ink">Page not found</h2>
      <p className="mt-2 max-w-md text-sm text-ink-secondary leading-relaxed">
        The address you opened does not match any page in PeopleHub. Return to your dashboard to keep working
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" onClick={handleGoHome}>
          <ArrowLeft className="h-4 w-4" />
          Back to {isAuthenticated ? 'dashboard' : 'sign in'}
        </Button>
        {isAuthenticated && (
          <Button
            variant="secondary"
            onClick={() => setActiveRoute('policies')}
          >
            Company policies
          </Button>
        )}
      </div>
    </div>
  );
};
