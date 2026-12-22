import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail, Moon, Sun } from 'lucide-react';
import { DEMO_EMPLOYEE_ID, DEMO_HR_ID, useAppStore } from '../store/AppStore';
import { Role } from '../types';
import { Avatar, Button, Input } from '../components/ui/Primitives';
import { cn, getInitials } from '../utils/helpers';

// Soft portrait tile tones tuned to sit calmly on evergreen #123C35
const TILE_TONES = [
  { bg: '#1B5047', ring: 'rgba(242,179,61,0.22)' },
  { bg: '#235A4E', ring: 'rgba(233,240,236,0.14)' },
  { bg: '#2D4F47', ring: 'rgba(242,179,61,0.16)' },
  { bg: '#18443C', ring: 'rgba(233,240,236,0.16)' },
  { bg: '#3B5C53', ring: 'rgba(242,179,61,0.20)' },
];

export const LoginPage: React.FC = () => {
  const { login, theme, toggleTheme, employees } = useAppStore();
  const [selectedRole, setSelectedRole] = useState<Role>('hr');
  const [email, setEmail] = useState('maya.patel@peoplehub.io');
  const [password, setPassword] = useState('peoplehub2026');
  const [error, setError] = useState('');

  const hrUser = employees.find((e) => e.id === DEMO_HR_ID);
  const empUser = employees.find((e) => e.id === DEMO_EMPLOYEE_ID);

  // Build 3 calm columns of portrait tiles for the mosaic
  const mosaicCols = useMemo(() => {
    const sample = employees.slice(0, 12);
    return [
      sample.slice(0, 4),
      sample.slice(4, 8),
      sample.slice(8, 12),
    ];
  }, [employees]);

  const handleRoleSwitch = (nextRole: Role) => {
    setSelectedRole(nextRole);
    setEmail(nextRole === 'hr' ? 'maya.patel@peoplehub.io' : 'aarav.sharma@peoplehub.io');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    login(selectedRole, selectedRole === 'hr' ? DEMO_HR_ID : DEMO_EMPLOYEE_ID);
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-surface paper-grain overflow-x-hidden">
      {/* Left Evergreen Portrait Mosaic Panel */}
      <section className="relative z-10 lg:col-span-7 bg-evergreen-fixed text-[#F1F4F2] flex flex-col justify-between overflow-hidden px-6 py-8 sm:px-10 lg:px-14 lg:py-12 min-h-[300px] lg:min-h-screen">
        {/* Top brand mark */}
        <div className="relative z-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-control bg-marigold text-[#15211E] font-display text-sm font-extrabold">
              P
            </div>
            <span className="font-display text-lg font-bold tracking-tight">PeopleHub</span>
          </div>

          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="lg:hidden rounded-control border border-white/15 p-2 text-[#D8E4DF] hover:bg-white/10 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {/* Slowly Animated Portrait Mosaic (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:grid grid-cols-3 gap-4 absolute inset-x-10 top-24 bottom-36 overflow-hidden pointer-events-none select-none"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 82%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 82%, transparent 100%)',
          }}
        >
          {mosaicCols.map((col, colIdx) => (
            <div
              key={colIdx}
              className={cn(
                'flex flex-col gap-4',
                colIdx === 1 ? 'mosaic-col-down pt-8' : 'mosaic-col-up'
              )}
            >
              {col.map((emp, idx) => {
                const tone = TILE_TONES[(colIdx * 3 + idx) % TILE_TONES.length];
                const isFeatured = (colIdx === 0 && idx === 1) || (colIdx === 2 && idx === 2);
                return (
                  <div
                    key={emp.id}
                    style={{
                      backgroundColor: tone.bg,
                      borderColor: isFeatured ? '#F2B33D' : tone.ring,
                    }}
                    className="rounded-panel border p-4 flex flex-col justify-between min-h-[146px]"
                  >
                    <div className="flex items-start justify-between">
                      <span
                        style={{ backgroundColor: isFeatured ? '#F2B33D' : emp.avatarColor }}
                        className={cn(
                          'flex h-12 w-12 items-center justify-center rounded-full font-display text-base font-bold',
                          isFeatured ? 'text-[#15211E]' : 'text-[#F4F7F5]'
                        )}
                      >
                        {getInitials(emp.firstName, emp.lastName)}
                      </span>
                      <span
                        className={cn(
                          'h-2 w-2 rounded-full mt-1',
                          emp.onlineStatus === 'online' ? 'bg-[#6CC4A8]' : 'bg-white/25'
                        )}
                      />
                    </div>
                    <div className="mt-4">
                      <p className="font-display text-sm font-semibold text-[#F4F7F5] leading-snug truncate">
                        {emp.firstName} {emp.lastName}
                      </p>
                      <p className="text-xs text-[#A9C0B8] truncate">{emp.roleTitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Compact Portrait Row (Mobile) */}
        <div className="lg:hidden relative z-20 my-6 flex items-center -space-x-2">
          {employees.slice(0, 7).map((emp, idx) => (
            <span
              key={emp.id}
              style={{ backgroundColor: idx === 2 ? '#F2B33D' : emp.avatarColor }}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full border-2 border-evergreen-fixed font-display text-xs font-bold',
                idx === 2 ? 'text-[#15211E]' : 'text-white'
              )}
            >
              {getInitials(emp.firstName, emp.lastName)}
            </span>
          ))}
        </div>

        {/* One short headline */}
        <div className="relative z-20 max-w-md">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.08] text-[#F4F7F5]">
            A calmer way to run your office.
          </h1>
        </div>
      </section>

      {/* Right Clean Sign-In Panel */}
      <section className="relative z-10 lg:col-span-5 bg-surface flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-14 lg:py-10">
        <div className="hidden lg:flex justify-end">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 rounded-control border border-line px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-marigold" /> : <Moon className="h-3.5 w-3.5 text-evergreen" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className="w-full max-w-sm mx-auto my-auto py-4 lg:py-0 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Sign in</h2>
            <p className="mt-1 text-sm text-ink-secondary">Select your portal to continue.</p>
          </div>

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-1 rounded-control bg-surface-muted p-1 border border-line">
            {(
              [
                { id: 'hr', label: 'HR Admin' },
                { id: 'employee', label: 'Employee' },
              ] as const
            ).map((r) => {
              const active = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleSwitch(r.id)}
                  className={cn(
                    'relative rounded-[4px] py-2 text-xs font-semibold transition-colors',
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="login-role-active"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-[4px] bg-surface border border-line"
                    />
                  )}
                  <span className="relative z-10">{r.label}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Work email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@peoplehub.io"
              leftIcon={<Mail className="h-4 w-4" />}
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              leftIcon={<Lock className="h-4 w-4" />}
              error={error}
              autoComplete="current-password"
            />

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Continue to {selectedRole === 'hr' ? 'HR Admin' : 'Employee'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {/* One-click Demo Accounts */}
          <div className="pt-5 border-t border-line space-y-2.5">
            <p className="text-xs font-medium text-ink-muted">Demo accounts</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {hrUser && (
                <button
                  type="button"
                  onClick={() => login('hr', hrUser.id)}
                  className="flex items-center gap-2.5 rounded-control border border-line bg-canvas/60 px-3 py-2.5 text-left hover:border-evergreen hover:bg-evergreen-soft/50 transition-colors"
                >
                  <Avatar firstName={hrUser.firstName} lastName={hrUser.lastName} color={hrUser.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-ink">{hrUser.firstName} {hrUser.lastName}</div>
                    <div className="truncate text-[11px] text-ink-muted">HR Admin</div>
                  </div>
                </button>
              )}
              {empUser && (
                <button
                  type="button"
                  onClick={() => login('employee', empUser.id)}
                  className="flex items-center gap-2.5 rounded-control border border-line bg-canvas/60 px-3 py-2.5 text-left hover:border-evergreen hover:bg-evergreen-soft/50 transition-colors"
                >
                  <Avatar firstName={empUser.firstName} lastName={empUser.lastName} color={empUser.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-ink">{empUser.firstName} {empUser.lastName}</div>
                    <div className="truncate text-[11px] text-ink-muted">Employee</div>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>

        <p className="text-xs text-ink-muted text-center lg:text-left">
          All sample records stay locally in your browser.
        </p>
      </section>
    </div>
  );
};
