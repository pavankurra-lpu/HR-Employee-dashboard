import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, Lock, Mail, MessageSquare, Moon, Sun } from 'lucide-react';
import { DEMO_EMPLOYEE_ID, DEMO_HR_ID, useAppStore } from '../store/AppStore';
import { Role } from '../types';
import { Avatar, Button, Input } from '../components/ui/Primitives';
import { cn } from '../utils/helpers';

export const LoginPage: React.FC = () => {
  const { login, theme, toggleTheme, employees } = useAppStore();
  const [selectedRole, setSelectedRole] = useState<Role>('hr');
  const [email, setEmail] = useState('maya.patel@peoplehub.io');
  const [password, setPassword] = useState('peoplehub2026');
  const [error, setError] = useState('');
  const [expanding, setExpanding] = useState(false);

  const hrUser = employees.find((e) => e.id === DEMO_HR_ID);
  const empUser = employees.find((e) => e.id === DEMO_EMPLOYEE_ID);

  // Mouse parallax motion values
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 120, damping: 20 });
  const smy = useSpring(my, { stiffness: 120, damping: 20 });
  const card1X = useTransform(smx, [-0.5, 0.5], [-18, 18]);
  const card1Y = useTransform(smy, [-0.5, 0.5], [-14, 14]);
  const card2X = useTransform(smx, [-0.5, 0.5], [22, -22]);
  const card2Y = useTransform(smy, [-0.5, 0.5], [-16, 16]);
  const card3X = useTransform(smx, [-0.5, 0.5], [-14, 14]);
  const card3Y = useTransform(smy, [-0.5, 0.5], [18, -18]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    mx.set(e.clientX / window.innerWidth - 0.5);
    my.set(e.clientY / window.innerHeight - 0.5);
  };

  const handleRoleSwitch = (nextRole: Role) => {
    setSelectedRole(nextRole);
    setEmail(nextRole === 'hr' ? 'maya.patel@peoplehub.io' : 'aarav.sharma@peoplehub.io');
    setError('');
  };

  const triggerLogin = (role: Role, id?: string) => {
    setExpanding(true);
    window.setTimeout(() => login(role, id), 240);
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
    triggerLogin(selectedRole, selectedRole === 'hr' ? DEMO_HR_ID : DEMO_EMPLOYEE_ID);
  };

  const isHr = selectedRole === 'hr';

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      animate={expanding ? { scale: 1.04, opacity: 0 } : { scale: 1, opacity: 1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-screen w-full bg-plum-deep text-[#F7F3FA] film-grain overflow-hidden flex flex-col justify-between p-5 sm:p-8"
    >
      {/* Animated Aurora Layer — color shifts between HR (orchid + apricot) and Employee (mint + apricot) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="aurora-blob-a absolute -top-[18%] -left-[10%] h-[62vw] w-[62vw] max-h-[680px] max-w-[680px] rounded-full blur-[110px] transition-colors duration-700"
          style={{
            background: isHr
              ? 'radial-gradient(circle, rgba(182,95,207,0.42) 0%, rgba(182,95,207,0.06) 65%, transparent 100%)'
              : 'radial-gradient(circle, rgba(53,181,138,0.36) 0%, rgba(53,181,138,0.06) 65%, transparent 100%)',
          }}
        />
        <div
          className="aurora-blob-b absolute -bottom-[20%] -right-[10%] h-[58vw] w-[58vw] max-h-[640px] max-w-[640px] rounded-full blur-[120px] transition-colors duration-700"
          style={{
            background: isHr
              ? 'radial-gradient(circle, rgba(255,154,98,0.34) 0%, rgba(255,154,98,0.05) 65%, transparent 100%)'
              : 'radial-gradient(circle, rgba(182,95,207,0.28) 0%, rgba(255,154,98,0.08) 65%, transparent 100%)',
          }}
        />
        <div
          className="absolute top-[38%] left-[44%] h-[360px] w-[360px] rounded-full blur-[100px] opacity-40 transition-colors duration-700"
          style={{ background: isHr ? 'rgba(53,181,138,0.20)' : 'rgba(255,154,98,0.24)' }}
        />
      </div>

      {/* Top minimal bar */}
      <header className="relative z-20 flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-gradient-to-br from-apricot to-orchid text-[#1C1224] font-display text-sm font-extrabold shadow-apricot">
            P
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-white">PeopleHub</span>
        </div>

        <button
          onClick={toggleTheme}
          aria-label="Toggle workspace theme"
          className="inline-flex items-center gap-1.5 rounded-control border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#E5DCEC] hover:bg-white/[0.12] transition-colors"
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-apricot" /> : <Moon className="h-3.5 w-3.5 text-orchid" />}
          <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
        </button>
      </header>

      {/* Center Stage: Floating Glass Card + Parallax Preview Cards */}
      <main className="relative z-20 flex-1 flex items-center justify-center my-6">
        <div className="relative w-full max-w-5xl flex items-center justify-center">
          {/* Drifting Preview Card 1: Clock-In (Top Left) */}
          <motion.div
            style={{ x: card1X, y: card1Y }}
            className="hidden lg:block absolute -left-2 top-6 w-60 rounded-panel glass-dark p-4 pointer-events-none select-none"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-mint/20 text-mint">
                <Clock className="h-4 w-4" />
              </span>
              <span className="rounded-full bg-mint/15 px-2 py-0.5 text-[10px] font-semibold text-mint">Live</span>
            </div>
            <p className="mt-3 text-xs text-[#BFB2CC]">{isHr ? 'Present today' : 'Shift started'}</p>
            <p className="mt-0.5 font-display text-xl font-bold text-white tabular-nums">
              {isHr ? '37 / 40' : '08:58 AM'}
            </p>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div className="h-full rounded-full bg-mint transition-all duration-500" style={{ width: isHr ? '92%' : '64%' }} />
            </div>
          </motion.div>

          {/* Drifting Preview Card 2: Leave Approved (Top Right) */}
          <motion.div
            style={{ x: card2X, y: card2Y }}
            className="hidden lg:block absolute -right-2 top-16 w-64 rounded-panel glass-dark p-4 pointer-events-none select-none"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-apricot/20 text-apricot">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {isHr ? '4 approvals waiting' : 'Leave approved'}
                </p>
                <p className="text-[11px] text-[#BFB2CC] truncate">
                  {isHr ? 'Review in your inbox' : 'Dec 28 – Dec 30 · 3 days'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Drifting Preview Card 3: New Message (Bottom Right) */}
          <motion.div
            style={{ x: card3X, y: card3Y }}
            className="hidden lg:block absolute left-6 bottom-6 w-64 rounded-panel glass-dark p-4 pointer-events-none select-none"
          >
            <div className="flex items-start gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-orchid/25 text-[#E5B4F4]">
                <MessageSquare className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {isHr ? '#announcements' : 'Maya Patel'}
                </p>
                <p className="text-[11px] text-[#BFB2CC] line-clamp-2 mt-0.5">
                  {isHr ? 'Year-end recharge day scheduled for Dec 31.' : 'Have a wonderful holiday break, Aarav!'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Main Floating Glass Sign-In Card */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[430px] rounded-[24px] glass-dark p-6 sm:p-8 space-y-6"
          >
            <div className="text-center space-y-1.5">
              <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                {isHr ? 'Welcome back, leader' : 'Welcome to your day'}
              </h1>
              <p className="text-xs sm:text-sm text-[#BFB2CC]">
                {isHr ? 'Sign in to run your people workspace.' : 'Clock in, check leave, and catch up with your team.'}
              </p>
            </div>

            {/* Role Toggle */}
            <div className="grid grid-cols-2 gap-1 rounded-control bg-white/[0.06] p-1 border border-white/10">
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
                      'relative rounded-[7px] py-2 text-xs font-semibold transition-colors',
                      active ? 'text-[#1C1224]' : 'text-[#C8BBD4] hover:text-white'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="login-role-glow"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className={cn(
                          'absolute inset-0 rounded-[7px]',
                          r.id === 'hr' ? 'bg-apricot' : 'bg-mint'
                        )}
                      />
                    )}
                    <span className="relative z-10">{r.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                dark
                label="Work email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@peoplehub.io"
                leftIcon={<Mail className="h-4 w-4" />}
                autoComplete="email"
              />
              <Input
                dark
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                leftIcon={<Lock className="h-4 w-4" />}
                error={error}
                autoComplete="current-password"
              />
              <Button
                type="submit"
                size="lg"
                className={cn(
                  'w-full',
                  !isHr && 'bg-mint text-[#0F241D] hover:bg-mint-hover shadow-none'
                )}
              >
                Enter {isHr ? 'HR portal' : 'Employee portal'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {/* Quick demo accounts */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <p className="text-[11px] font-medium text-[#A695B8] text-center">One-click demo access</p>
              <div className="grid grid-cols-2 gap-2.5">
                {hrUser && (
                  <button
                    type="button"
                    onClick={() => triggerLogin('hr', hrUser.id)}
                    className="flex items-center gap-2 rounded-control border border-white/12 bg-white/[0.05] px-2.5 py-2 text-left hover:border-apricot/60 hover:bg-white/[0.09] transition-colors"
                  >
                    <Avatar firstName={hrUser.firstName} lastName={hrUser.lastName} color={hrUser.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">{hrUser.firstName}</div>
                      <div className="truncate text-[10px] text-apricot">HR Admin</div>
                    </div>
                  </button>
                )}
                {empUser && (
                  <button
                    type="button"
                    onClick={() => triggerLogin('employee', empUser.id)}
                    className="flex items-center gap-2 rounded-control border border-white/12 bg-white/[0.05] px-2.5 py-2 text-left hover:border-mint/60 hover:bg-white/[0.09] transition-colors"
                  >
                    <Avatar firstName={empUser.firstName} lastName={empUser.lastName} color={empUser.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">{empUser.firstName}</div>
                      <div className="truncate text-[10px] text-mint">Employee</div>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="relative z-20 text-center text-[11px] text-[#9D8BAE]">
        PeopleHub demo workspace · Stored locally in your browser
      </footer>
    </motion.div>
  );
};
