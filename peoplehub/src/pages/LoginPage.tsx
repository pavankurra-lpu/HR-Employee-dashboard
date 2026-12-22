import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Lock, Mail, Moon, Shield, Sparkles, Sun, User } from 'lucide-react';
import { DEMO_EMPLOYEE_ID, DEMO_HR_ID, useAppStore } from '../store/AppStore';
import { Role } from '../types';
import { Avatar, Button, Input } from '../components/ui/Primitives';
import { cn } from '../utils/helpers';

export const LoginPage: React.FC = () => {
  const { login, theme, toggleTheme, employees } = useAppStore();
  const [selectedRole, setSelectedRole] = useState<Role>('hr');
  const [email, setEmail] = useState('maya.patel@peoplehub.io');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState('');

  const hrUser = employees.find((e) => e.id === DEMO_HR_ID);
  const empUser = employees.find((e) => e.id === DEMO_EMPLOYEE_ID);

  const handleRoleSwitch = (nextRole: Role) => {
    setSelectedRole(nextRole);
    setEmail(nextRole === 'hr' ? 'maya.patel@peoplehub.io' : 'aarav.sharma@peoplehub.io');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    login(selectedRole, selectedRole === 'hr' ? DEMO_HR_ID : DEMO_EMPLOYEE_ID);
  };

  return (
    <div className="min-h-screen bg-canvas mesh-hero grain-overlay flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      {/* Top minimal bar */}
      <div className="relative z-10 flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl accent-gradient text-white shadow-glow font-display font-extrabold text-base">
            P
          </div>
          <div>
            <div className="font-display text-lg font-extrabold tracking-tight text-ink leading-none">
              People<span className="accent-text">Hub</span>
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted mt-0.5">
              Connected Workforce OS
            </div>
          </div>
        </div>
        <button
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="rounded-xl border border-line glass-surface p-2.5 text-ink-secondary hover:text-ink transition-colors"
        >
          {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Main split */}
      <div className="relative z-10 my-8 grid max-w-6xl w-full mx-auto gap-10 lg:grid-cols-12 items-center">
        {/* Left editorial pitch */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-surface/75 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-soft dark:border-brand-500/30 dark:text-brand-300">
            <Sparkles className="h-3.5 w-3.5" />
            Two connected portals · Shared live store
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1.08]">
            Calm, modern HR built for <span className="accent-text">people-first</span> teams.
          </h1>
          <p className="text-base text-ink-secondary max-w-lg leading-relaxed">
            Switch seamlessly between the HR Admin command center and Employee self-service portal. Approve leaves, run payroll, track goals, and chat in real time with 40 teammates across 6 departments.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {[
              { value: '40', label: 'Active employees' },
              { value: '6', label: 'Departments' },
              { value: '100%', label: 'Synced live' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-line bg-surface/65 backdrop-blur-sm p-4">
                <div className="font-display text-2xl font-extrabold text-ink">{stat.value}</div>
                <div className="text-xs text-ink-muted mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          <ul className="space-y-2 text-sm text-ink-secondary">
            {[
              'Leave, payroll, expenses & chat stay synced across portals',
              'Role-aware permissions & private employee records',
              'Keyboard-first command palette (⌘K) and full dark mode',
            ].map((line) => (
              <li key={line} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Right glass sign-in card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.38, delay: 0.08 }}
          className="lg:col-span-6 flex justify-center lg:justify-end"
        >
          <div className="w-full max-w-md rounded-3xl border border-line glass-surface shadow-elevated p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-ink">Sign in to PeopleHub</h2>
              <p className="mt-1 text-xs text-ink-secondary">Choose a portal role or jump straight in with a demo account.</p>
            </div>

            {/* Role switch */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-surface-muted p-1 border border-line">
              {(
                [
                  { id: 'hr', label: 'HR Admin', icon: Shield },
                  { id: 'employee', label: 'Employee', icon: User },
                ] as const
              ).map((r) => {
                const Icon = r.icon;
                const active = selectedRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleSwitch(r.id)}
                    className={cn(
                      'relative flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-colors',
                      active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="login-role-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-surface shadow-soft border border-line"
                      />
                    )}
                    <Icon className={cn('relative z-10 h-4 w-4', active && 'text-brand-600 dark:text-brand-400')} />
                    <span className="relative z-10">{r.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Input
                  label="Work email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@peoplehub.io"
                  className="pl-10"
                />
                <Mail className="pointer-events-none absolute left-3.5 top-[34px] h-4 w-4 text-ink-muted" />
              </div>

              <div className="relative">
                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="pl-10"
                  error={error}
                />
                <Lock className="pointer-events-none absolute left-3.5 top-[34px] h-4 w-4 text-ink-muted" />
              </div>

              <Button type="submit" variant="gradient" size="lg" className="w-full">
                Enter {selectedRole === 'hr' ? 'HR Admin Portal' : 'Employee Portal'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {/* Demo accounts */}
            <div className="space-y-2.5 pt-2 border-t border-line">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">One-click demo accounts</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hrUser && (
                  <button
                    type="button"
                    onClick={() => login('hr', hrUser.id)}
                    className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface p-2.5 text-left hover:border-brand-500/40 hover:shadow-soft transition-all"
                  >
                    <Avatar firstName={hrUser.firstName} lastName={hrUser.lastName} color={hrUser.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-ink">{hrUser.firstName} {hrUser.lastName}</div>
                      <div className="truncate text-[10px] font-medium text-brand-600 dark:text-brand-400">HR Admin</div>
                    </div>
                  </button>
                )}
                {empUser && (
                  <button
                    type="button"
                    onClick={() => login('employee', empUser.id)}
                    className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface p-2.5 text-left hover:border-cyan-500/40 hover:shadow-soft transition-all"
                  >
                    <Avatar firstName={empUser.firstName} lastName={empUser.lastName} color={empUser.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-ink">{empUser.firstName} {empUser.lastName}</div>
                      <div className="truncate text-[10px] font-medium text-cyan-600 dark:text-cyan-400">Employee</div>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="relative z-10 text-center text-[11px] text-ink-muted">
        PeopleHub Demo Workspace · All data is stored locally in your browser.
      </div>
    </div>
  );
};
