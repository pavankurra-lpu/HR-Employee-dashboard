import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, Eye, EyeOff, Loader2, Moon, Sun } from 'lucide-react';
import { DEMO_EMPLOYEE_ID, DEMO_HR_ID, useAppStore } from '../store/AppStore';
import { Role } from '../types';
import { HubButton } from '../components/ui/button';
import { HubInput } from '../components/ui/input';
import { HubLabel } from '../components/ui/label';
import { HubCheckbox } from '../components/ui/checkbox';
import { HubDialog, HubDialogContent } from '../components/ui/dialog';
import { Avatar } from '../components/ui/Primitives';
import { cn } from '../lib/utils';

const ROLE_CONTENT: Record<Role, { photo: string; alt: string; headline: string; subtitle: string; defaultEmail: string }> = {
  hr: {
    photo: '/images/employee-team.jpg',
    alt: 'People operations leaders collaborating in a bright modern office',
    headline: 'Lead your team with clarity',
    subtitle: 'Manage people, time off, payroll, and hiring in one calm workspace',
    defaultEmail: 'maya.patel@peoplehub.io',
  },
  employee: {
    photo: '/images/hr-team.jpg',
    alt: 'Colleagues working together on laptops around a shared office table',
    headline: 'Your workday, all in one place',
    subtitle: 'Clock in, check leave balances, view payslips, and message teammates',
    defaultEmail: 'aarav.sharma@peoplehub.io',
  },
};

export const LoginPage: React.FC = () => {
  const { login, theme, toggleTheme, employees } = useAppStore();
  const [selectedRole, setSelectedRole] = useState<Role>('hr');
  const [email, setEmail] = useState(ROLE_CONTENT.hr.defaultEmail);
  const [password, setPassword] = useState('peoplehub2026');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [shakeCount, setShakeCount] = useState(0);
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [leaving, setLeaving] = useState(false);

  // Forgot password dialog state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetState, setResetState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const hrUser = employees.find((e) => e.id === DEMO_HR_ID);
  const empUser = employees.find((e) => e.id === DEMO_EMPLOYEE_ID);
  const content = ROLE_CONTENT[selectedRole];
  const year = new Date().getFullYear();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    };
  }, []);

  const handleRoleSwitch = (nextRole: Role) => {
    setSelectedRole(nextRole);
    setEmail(ROLE_CONTENT[nextRole].defaultEmail);
    setEmailError('');
    setPasswordError('');
    setFormError('');
  };

  const validateEmailValue = (val: string) => {
    if (!val.trim()) return 'Enter your work email';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) return 'Enter a valid email address';
    return '';
  };

  const validatePasswordValue = (val: string) => {
    if (!val) return 'Enter your password';
    if (val.length < 4) return 'Password must be at least 4 characters';
    return '';
  };

  const completeSignIn = (role: Role, employeeId?: string) => {
    setSubmitState('success');
    window.setTimeout(() => {
      setLeaving(true);
      window.setTimeout(() => {
        login(role, employeeId ?? (role === 'hr' ? DEMO_HR_ID : DEMO_EMPLOYEE_ID));
      }, 220);
    }, 360);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitState !== 'idle') return;

    const eErr = validateEmailValue(email);
    const pErr = validatePasswordValue(password);
    setEmailError(eErr);
    setPasswordError(pErr);

    if (eErr || pErr) {
      setFormError('Check the highlighted fields and try again');
      setShakeCount((c) => c + 1);
      return;
    }

    setFormError('');
    setSubmitState('loading');
    window.setTimeout(() => {
      completeSignIn(selectedRole);
    }, 520);
  };

  const handleDemoClick = (role: Role, id: string) => {
    if (submitState !== 'idle') return;
    setSelectedRole(role);
    setEmail(role === 'hr' ? ROLE_CONTENT.hr.defaultEmail : ROLE_CONTENT.employee.defaultEmail);
    setEmailError('');
    setPasswordError('');
    setFormError('');
    setSubmitState('loading');
    window.setTimeout(() => {
      completeSignIn(role, id);
    }, 420);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmailValue(resetEmail);
    if (err) {
      setResetError(err);
      return;
    }
    setResetError('');
    setResetState('sending');
    window.setTimeout(() => {
      setResetState('sent');
    }, 550);
  };

  const openForgotDialog = () => {
    setResetEmail(email);
    setResetError('');
    setResetState('idle');
    setForgotOpen(true);
  };

  return (
    <motion.div
      animate={leaving ? { opacity: 0, scale: 1.01 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="min-h-screen w-full flex flex-col lg:flex-row bg-warmwhite dark:bg-navy overflow-x-hidden"
    >
      {/* LEFT HALF: Solid Deep Navy area with logo + headline, and clean licensed photo with ZERO gradient overlay */}
      <section className="w-full lg:w-1/2 bg-navy flex flex-col shrink-0">
        {/* Solid Navy Top Header */}
        <div className="px-6 py-6 sm:px-10 sm:py-8 lg:px-14 lg:pt-12 lg:pb-10 flex flex-col justify-between gap-6 lg:gap-10">
          <div className="flex items-center justify-between">
            <a
              href="#/login"
              onClick={(e) => { e.preventDefault(); window.location.hash = '#/login'; }}
              className="inline-flex items-center gap-2.5 text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-control bg-cobalt text-white text-sm font-extrabold">
                P
              </span>
              <span className="text-lg font-bold">PeopleHub</span>
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="lg:hidden rounded-control p-2 text-[#CBD5E3] hover:bg-navy-soft hover:text-white transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="max-w-md min-h-[68px] lg:min-h-[88px] flex items-end">
            <AnimatePresence mode="wait">
              <motion.h1
                key={selectedRole}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-white leading-[1.16]"
              >
                {content.headline}
              </motion.h1>
            </AnimatePresence>
          </div>
        </div>

        {/* Crisp Team Photo — NO gradient overlay */}
        <div className="relative w-full h-[210px] sm:h-[260px] lg:h-auto lg:flex-1 lg:min-h-[380px] overflow-hidden bg-navy-soft">
          <AnimatePresence mode="wait">
            <motion.img
              key={content.photo}
              src={content.photo}
              alt={content.alt}
              initial={{ opacity: 0.35, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="h-full w-full object-cover object-center"
            />
          </AnimatePresence>
        </div>
      </section>

      {/* RIGHT HALF: Warm white open canvas, form vertically centered (~400px wide), NO floating center card */}
      <section className="w-full lg:w-1/2 flex-1 bg-warmwhite dark:bg-navy flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 lg:py-10">
        {/* Desktop theme toggle */}
        <div className="hidden lg:flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 rounded-control px-3 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>

        {/* Centered Form (~400px) */}
        <motion.div
          key={shakeCount}
          animate={shakeCount > 0 ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.38 }}
          className="w-full max-w-[400px] mx-auto my-auto py-4 lg:py-8 space-y-7"
        >
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24 }}
            className="space-y-1.5"
          >
            <h2 className="text-[28px] font-bold text-ink leading-tight">Sign in</h2>
            <p className="text-sm text-ink-secondary">{content.subtitle}</p>
          </motion.div>

          {/* HR Admin / Employee Switch with sliding indicator */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.05 }}
            role="tablist"
            aria-label="Portal role"
            className="grid grid-cols-2 rounded-control bg-surface-muted p-1"
          >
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
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleRoleSwitch(r.id)}
                  className={cn(
                    'relative h-10 rounded-[6px] text-sm font-semibold transition-colors',
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="login-role-slider"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-[6px] bg-surface"
                    />
                  )}
                  <span className="relative z-10">{r.label}</span>
                </button>
              );
            })}
          </motion.div>

          {/* Main Form */}
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.1 }}
            onSubmit={handleSubmit}
            className="space-y-5"
            noValidate
          >
            {formError && (
              <div role="alert" className="flex items-start gap-2.5 rounded-control bg-danger-soft px-3.5 py-3 text-xs font-medium text-danger-text">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-2">
              <HubLabel htmlFor="login-email">Work email</HubLabel>
              <HubInput
                id="login-email"
                type="email"
                value={email}
                autoComplete="email"
                placeholder="name@company.com"
                hasError={Boolean(emailError)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                  if (formError) setFormError('');
                }}
                onBlur={() => setEmailError(validateEmailValue(email))}
              />
              {emailError && <p className="text-xs font-medium text-danger-text">{emailError}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <HubLabel htmlFor="login-password">Password</HubLabel>
                <button
                  type="button"
                  onClick={openForgotDialog}
                  className="text-xs font-semibold text-cobalt hover:underline"
                >
                  Forgot password
                </button>
              </div>
              <div className="relative">
                <HubInput
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  hasError={Boolean(passwordError)}
                  className="pr-12"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError('');
                    if (formError) setFormError('');
                  }}
                  onBlur={() => setPasswordError(validatePasswordValue(password))}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0 top-0 h-12 w-12 flex items-center justify-center text-ink-muted hover:text-ink transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordError && <p className="text-xs font-medium text-danger-text">{passwordError}</p>}
              {capsLockOn && !passwordError && (
                <p className="text-xs font-medium text-warning-text">Caps Lock is on</p>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <HubCheckbox
                id="remember-me"
                checked={rememberMe}
                onCheckedChange={(v) => setRememberMe(v === true)}
              />
              <HubLabel htmlFor="remember-me" className="font-medium text-ink-secondary cursor-pointer">
                Remember me
              </HubLabel>
            </div>

            <HubButton
              type="submit"
              tone={submitState === 'success' ? 'navy' : 'cobalt'}
              className="w-full"
              disabled={submitState !== 'idle'}
            >
              {submitState === 'loading' && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in
                </>
              )}
              {submitState === 'success' && (
                <>
                  <Check className="h-4 w-4" />
                  Signed in
                </>
              )}
              {submitState === 'idle' && (
                <span>Sign in as {selectedRole === 'hr' ? 'HR Admin' : 'Employee'}</span>
              )}
            </HubButton>
          </motion.form>

          {/* Two Demo Accounts */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.15 }}
            className="space-y-3 pt-2"
          >
            <p className="text-xs font-semibold text-ink-muted">Demo accounts</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hrUser && (
                <button
                  type="button"
                  disabled={submitState !== 'idle'}
                  onClick={() => handleDemoClick('hr', hrUser.id)}
                  className="flex items-center gap-3 rounded-control bg-surface-muted px-3.5 py-2.5 text-left hover:bg-line transition-colors disabled:opacity-60"
                >
                  <Avatar firstName={hrUser.firstName} lastName={hrUser.lastName} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-ink">{hrUser.firstName} {hrUser.lastName}</div>
                    <div className="truncate text-xs text-ink-muted">HR Admin</div>
                  </div>
                </button>
              )}
              {empUser && (
                <button
                  type="button"
                  disabled={submitState !== 'idle'}
                  onClick={() => handleDemoClick('employee', empUser.id)}
                  className="flex items-center gap-3 rounded-control bg-surface-muted px-3.5 py-2.5 text-left hover:bg-line transition-colors disabled:opacity-60"
                >
                  <Avatar firstName={empUser.firstName} lastName={empUser.lastName} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-ink">{empUser.firstName} {empUser.lastName}</div>
                    <div className="truncate text-xs text-ink-muted">Employee</div>
                  </div>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Footer with real working links */}
        <footer className="w-full max-w-[400px] mx-auto pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <span>© {year} PeopleHub</span>
          <div className="flex items-center gap-5">
            <a href="#/privacy" className="hover:text-ink transition-colors">Privacy</a>
            <a href="#/terms" className="hover:text-ink transition-colors">Terms</a>
            <a href="#/support" className="hover:text-ink transition-colors">Support</a>
          </div>
        </footer>
      </section>

      {/* Forgot Password Radix Dialog */}
      <HubDialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <HubDialogContent
          title="Reset password"
          description="Enter your work email and we will send a password reset link"
        >
          {resetState === 'sent' ? (
            <div className="space-y-5">
              <div className="rounded-control bg-success-soft px-4 py-3 text-sm font-medium text-success-text">
                A reset link has been sent to {resetEmail}
              </div>
              <HubButton tone="cobalt" className="w-full" onClick={() => setForgotOpen(false)}>
                Return to sign in
              </HubButton>
            </div>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-5" noValidate>
              <div className="space-y-2">
                <HubLabel htmlFor="reset-email">Work email</HubLabel>
                <HubInput
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  placeholder="name@company.com"
                  hasError={Boolean(resetError)}
                  onChange={(e) => { setResetEmail(e.target.value); if (resetError) setResetError(''); }}
                />
                {resetError && <p className="text-xs font-medium text-danger-text">{resetError}</p>}
              </div>
              <div className="flex justify-end gap-2.5">
                <HubButton type="button" tone="outline" onClick={() => setForgotOpen(false)}>
                  Cancel
                </HubButton>
                <HubButton type="submit" tone="cobalt" disabled={resetState === 'sending'}>
                  {resetState === 'sending' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending
                    </>
                  ) : (
                    'Send reset link'
                  )}
                </HubButton>
              </div>
            </form>
          )}
        </HubDialogContent>
      </HubDialog>
    </motion.div>
  );
};
