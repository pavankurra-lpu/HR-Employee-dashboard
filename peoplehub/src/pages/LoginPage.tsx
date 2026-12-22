import React, { useState } from 'react';
import { Lock, Mail, Moon, Sun } from 'lucide-react';
import { DEMO_EMPLOYEE_ID, DEMO_HR_ID, useAppStore } from '../store/AppStore';
import { Role } from '../types';
import { Button, Input } from '../components/ui/Primitives';
import { cn } from '../utils/helpers';

export const LoginPage: React.FC = () => {
  const { login, theme, toggleTheme, employees } = useAppStore();
  const [selectedRole, setSelectedRole] = useState<Role>('hr');
  const [email, setEmail] = useState('maya.patel@peoplehub.io');
  const [password, setPassword] = useState('peoplehub2026');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const hrUser = employees.find((e) => e.id === DEMO_HR_ID);
  const empUser = employees.find((e) => e.id === DEMO_EMPLOYEE_ID);
  const year = new Date().getFullYear();

  const handleRoleSwitch = (nextRole: Role) => {
    setSelectedRole(nextRole);
    setEmail(nextRole === 'hr' ? 'maya.patel@peoplehub.io' : 'aarav.sharma@peoplehub.io');
    setEmailError('');
    setPasswordError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let invalid = false;
    if (!email.trim() || !email.includes('@')) {
      setEmailError('Enter a valid work email address');
      invalid = true;
    } else {
      setEmailError('');
    }
    if (password.trim().length < 4) {
      setPasswordError('Password must be at least 4 characters');
      invalid = true;
    } else {
      setPasswordError('');
    }
    if (invalid) return;
    login(selectedRole, selectedRole === 'hr' ? DEMO_HR_ID : DEMO_EMPLOYEE_ID);
  };

  return (
    <div className="min-h-screen w-full bg-canvas text-ink flex flex-col justify-between px-4 py-6 sm:px-6">
      {/* Simple top bar */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between">
        <a
          href="#/login"
          onClick={(e) => { e.preventDefault(); window.location.hash = '#/login'; }}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-accent text-white text-sm font-bold">
            P
          </span>
          <span className="text-base font-bold text-ink">PeopleHub</span>
        </a>

        <button
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="rounded-control p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      {/* One simple centered sign-in form */}
      <main className="w-full max-w-[380px] mx-auto my-10">
        <div className="bg-surface rounded-panel p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-ink">Sign in</h1>
            <p className="text-sm text-ink-secondary">Choose a portal to continue</p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-control bg-surface-muted p-1">
            {(
              [
                { id: 'hr', label: 'HR Admin' },
                { id: 'employee', label: 'Employee' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRoleSwitch(r.id)}
                className={cn(
                  'rounded-control py-2 text-xs font-medium transition-colors',
                  selectedRole === r.id ? 'bg-surface text-ink' : 'text-ink-muted hover:text-ink'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Work email"
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(''); }}
              placeholder="name@peoplehub.io"
              leftIcon={<Mail className="h-4 w-4" />}
              error={emailError}
              autoComplete="email"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); if (passwordError) setPasswordError(''); }}
              placeholder="Enter password"
              leftIcon={<Lock className="h-4 w-4" />}
              error={passwordError}
              autoComplete="current-password"
              required
            />
            <Button type="submit" variant="primary" size="lg" className="w-full">
              Continue as {selectedRole === 'hr' ? 'HR Admin' : 'Employee'}
            </Button>
          </form>

          <div className="space-y-2 pt-2">
            <p className="text-xs text-ink-muted">Quick demo access</p>
            <div className="grid grid-cols-2 gap-2">
              {hrUser && (
                <Button type="button" variant="secondary" size="sm" onClick={() => login('hr', hrUser.id)}>
                  {hrUser.firstName} (HR)
                </Button>
              )}
              {empUser && (
                <Button type="button" variant="secondary" size="sm" onClick={() => login('employee', empUser.id)}>
                  {empUser.firstName} (Staff)
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-ink-muted">
        <p>© {year} PeopleHub</p>
        <p>Demo data stays locally in your browser</p>
      </footer>
    </div>
  );
};
