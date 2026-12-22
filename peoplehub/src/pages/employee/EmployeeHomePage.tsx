import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Cake,
  Calendar,
  CalendarOff,
  CheckCircle2,
  Clock,
  CreditCard,
  Megaphone,
  Play,
  Receipt,
  Sparkles,
  Square,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Badge, Button, ProgressBar } from '../../components/ui/Primitives';
import { TODAY, cn, formatCurrency, formatDate, formatDuration } from '../../utils/helpers';

export const EmployeeHomePage: React.FC = () => {
  const {
    currentUser,
    activeClock,
    clockIn,
    clockOut,
    shifts,
    holidays,
    announcements,
    toggleAcknowledgeAnnouncement,
    goals,
    enrollments,
    leaveRequests,
    payslips,
    employees,
    setActiveRoute,
    triggerCelebration,
  } = useAppStore();

  const [elapsed, setElapsed] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const isClockedIn = activeClock?.employeeId === currentUser.id;
  const shift = shifts.find((s) => s.id === currentUser.shiftId) ?? shifts[0];

  useEffect(() => {
    if (!isClockedIn || !activeClock) {
      setElapsed(0);
      return;
    }
    const update = () => setElapsed(Date.now() - activeClock.startedAt);
    update();
    const t = window.setInterval(update, 1000);
    return () => window.clearInterval(t);
  }, [isClockedIn, activeClock]);

  const handleClockToggle = () => {
    setPulseKey((k) => k + 1);
    if (isClockedIn) clockOut();
    else clockIn();
  };

  // Shift timeline milestones (09:00 – 17:30 by default)
  const timelineStops = useMemo(() => {
    const start = shift?.startTime ?? '09:00';
    const end = shift?.endTime ?? '17:30';
    return [
      { time: start, label: 'Shift start', state: 'done' as const },
      { time: '10:00', label: 'Core overlap begins', state: isClockedIn ? 'active' as const : 'upcoming' as const },
      { time: '13:00', label: 'Lunch break', state: 'upcoming' as const },
      { time: '14:00', label: 'Core overlap ends', state: 'upcoming' as const },
      { time: end, label: 'Shift end', state: 'upcoming' as const },
    ];
  }, [shift, isClockedIn]);

  const shiftProgressPct = useMemo(() => {
    if (!isClockedIn) return 12;
    const eightHrsMs = 8 * 3600 * 1000;
    return Math.min(100, Math.max(8, Math.round((elapsed / eightHrsMs) * 100)));
  }, [isClockedIn, elapsed]);

  const myGoals = goals.filter((g) => g.employeeId === currentUser.id);
  const myPendingLeaves = leaveRequests.filter((l) => l.employeeId === currentUser.id && l.status === 'pending');
  const myLatestPayslip = payslips
    .filter((p) => p.employeeId === currentUser.id)
    .sort((a, b) => b.month.localeCompare(a.month))[0];
  const myActiveCourses = enrollments.filter((e) => e.employeeId === currentUser.id && e.status !== 'completed');
  const upcomingHolidays = holidays.filter((h) => h.date >= TODAY).slice(0, 3);
  const celebrations = employees.filter((e) => e.birthdayToday || e.anniversaryToday);

  const annualLeft = currentUser.leaveBalance.annual.total - currentUser.leaveBalance.annual.used;
  const sickLeft = currentUser.leaveBalance.sick.total - currentUser.leaveBalance.sick.used;
  const casualLeft = currentUser.leaveBalance.casual.total - currentUser.leaveBalance.casual.used;

  return (
    <div className="space-y-6">
      {/* Large Signature Clock-In Panel + Shift Timeline */}
      <section className="panel-surface overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Evergreen Clock-in Zone */}
        <div className="lg:col-span-5 bg-evergreen-fixed text-[#F4F7F5] p-6 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden">
          <div>
            <p className="text-xs font-medium text-[#A9C0B8]">
              {formatDate(TODAY, { weekday: 'long', month: 'long', day: 'numeric' })} · {currentUser.workMode}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              Good evening, {currentUser.firstName}
            </h1>
            <p className="mt-2 text-xs text-[#C4D4CE]">
              {myPendingLeaves.length} pending leave · {myActiveCourses.length} active courses
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-[#A9C0B8]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{isClockedIn ? 'Elapsed today' : 'Ready to start'}</span>
                </div>
                <motion.div
                  key={pulseKey}
                  initial={{ scale: 0.96, opacity: 0.8 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="mt-1 font-display text-4xl sm:text-[44px] font-bold tracking-tight tabular-nums leading-none"
                >
                  {formatDuration(elapsed)}
                </motion.div>
              </div>
              <Badge tone={isClockedIn ? 'warning' : 'neutral'} dot className={isClockedIn ? 'bg-marigold/20 text-marigold' : 'bg-white/10 text-[#D8E4DF] border-transparent'}>
                {isClockedIn ? 'Clocked in' : 'Off clock'}
              </Badge>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleClockToggle}
              className={cn(
                'relative w-full inline-flex items-center justify-center gap-2 rounded-control px-5 py-3 text-sm font-semibold transition-colors overflow-hidden',
                isClockedIn
                  ? 'bg-coral text-white hover:bg-coral-hover'
                  : 'bg-marigold text-[#15211E] hover:bg-marigold-hover'
              )}
            >
              {isClockedIn && (
                <motion.span
                  key={`ripple-${pulseKey}`}
                  initial={{ scale: 0, opacity: 0.45 }}
                  animate={{ scale: 3.5, opacity: 0 }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className="pointer-events-none absolute h-10 w-10 rounded-full bg-white"
                />
              )}
              {isClockedIn ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
              <span>{isClockedIn ? 'Clock out' : 'Clock in'}</span>
            </motion.button>
          </div>
        </div>

        {/* Right Shift Timeline */}
        <div className="lg:col-span-7 bg-surface p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">Today’s shift timeline</h2>
              <p className="text-xs text-ink-muted">
                {shift?.name} · {shift?.startTime} – {shift?.endTime} ({shift?.days})
              </p>
            </div>
            <span className="text-xs font-medium text-ink-secondary tabular-nums">
              {shift?.graceMinutes ?? 15} min grace window
            </span>
          </div>

          <div className="space-y-4">
            {/* Horizontal progress bar */}
            <div className="relative h-2 w-full rounded-full bg-surface-muted overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${shiftProgressPct}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className={cn('h-full rounded-full', isClockedIn ? 'bg-evergreen' : 'bg-line-strong')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {timelineStops.map((stop) => (
                <div
                  key={stop.time}
                  className={cn(
                    'rounded-control border px-3 py-2.5 transition-colors',
                    stop.state === 'active'
                      ? 'border-marigold bg-marigold-soft'
                      : 'border-line bg-canvas/50'
                  )}
                >
                  <p className="font-display text-sm font-bold tabular-nums text-ink">{stop.time}</p>
                  <p className="text-[11px] text-ink-secondary leading-snug mt-0.5">{stop.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 border-t border-line">
            {[
              { label: 'Apply leave', icon: CalendarOff, route: 'my-leave' },
              { label: 'Payslips', icon: CreditCard, route: 'my-payroll' },
              { label: 'Expenses', icon: Receipt, route: 'my-expenses' },
              { label: 'Goals', icon: Award, route: 'my-performance' },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <button
                  key={q.label}
                  onClick={() => setActiveRoute(q.route)}
                  className="flex items-center justify-between gap-2 rounded-control border border-line px-3 py-2 text-xs font-medium text-ink hover:bg-surface-muted transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <Icon className="h-3.5 w-3.5 text-evergreen dark:text-marigold shrink-0" />
                    <span className="truncate">{q.label}</span>
                  </span>
                  <ArrowRight className="h-3 w-3 text-ink-muted shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leave Balances Strip */}
      <section className="panel-surface grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-line overflow-hidden">
        {[
          { label: 'Annual leave', left: annualLeft, total: currentUser.leaveBalance.annual.total, bar: 'bg-evergreen' },
          { label: 'Sick leave', left: sickLeft, total: currentUser.leaveBalance.sick.total, bar: 'bg-moss' },
          { label: 'Casual leave', left: casualLeft, total: currentUser.leaveBalance.casual.total, bar: 'bg-marigold' },
        ].map((b) => (
          <div key={b.label} className="p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-ink-secondary">{b.label}</span>
              <button onClick={() => setActiveRoute('my-leave')} className="text-xs font-medium text-evergreen hover:underline dark:text-marigold">
                Request
              </button>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-bold tabular-nums text-ink">{b.left}</span>
              <span className="text-xs text-ink-muted">of {b.total} days left</span>
            </div>
            <ProgressBar value={(b.left / b.total) * 100} color={b.bar} height="h-1.5" />
          </div>
        ))}
      </section>

      {/* Main Split: Tasks & Goals + Announcements / Holidays / Celebrations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Tasks & Goals */}
        <section className="lg:col-span-7 panel-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Tasks & goals</h2>
              <p className="text-xs text-ink-muted">H2 2026 review closes Jan 15, 2027</p>
            </div>
            <button onClick={() => setActiveRoute('my-performance')} className="text-xs font-medium text-evergreen hover:underline dark:text-marigold">
              Manage all
            </button>
          </div>
          <div className="divide-y divide-line">
            {myGoals.map((g) => (
              <div key={g.id} className="px-5 py-4 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className={cn('h-4 w-4 shrink-0', g.status === 'completed' ? 'text-moss' : 'text-ink-muted')} />
                    <span className="truncate text-sm font-semibold text-ink">{g.title}</span>
                  </div>
                  <Badge tone={g.status === 'completed' ? 'success' : g.status === 'at_risk' ? 'danger' : 'brand'}>
                    {g.progress}%
                  </Badge>
                </div>
                <ProgressBar value={g.progress} height="h-1.5" />
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>{g.category}</span>
                  <span>Due {formatDate(g.dueDate, { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            ))}
          </div>
          {myLatestPayslip && (
            <div className="border-t border-line bg-canvas/50 px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="text-xs text-ink-secondary">
                Latest payslip ({myLatestPayslip.label}): <strong className="text-ink font-semibold tabular-nums">{formatCurrency(myLatestPayslip.netPay)}</strong>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setActiveRoute('my-payroll')}>
                View payslip
              </Button>
            </div>
          )}
        </section>

        {/* Announcements + Holidays + Celebrations */}
        <aside className="lg:col-span-5 space-y-5">
          <section className="panel-surface overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
              <Megaphone className="h-4 w-4 text-evergreen dark:text-marigold" />
              <h2 className="font-display text-base font-bold text-ink">Announcements</h2>
            </div>
            <div className="divide-y divide-line">
              {announcements.slice(0, 3).map((ann) => {
                const acked = ann.acknowledgedBy.includes(currentUser.id);
                return (
                  <div key={ann.id} className="px-5 py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={ann.category === 'Celebration' ? 'warning' : 'brand'}>{ann.category}</Badge>
                      <span className="text-[11px] text-ink-muted">{formatDate(ann.createdAt, { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{ann.title}</h3>
                    <p className="text-xs text-ink-secondary line-clamp-2">{ann.body}</p>
                    <div className="pt-1 flex justify-end">
                      <button
                        onClick={() => toggleAcknowledgeAnnouncement(ann.id)}
                        className={cn(
                          'text-xs font-medium transition-colors',
                          acked ? 'text-moss' : 'text-evergreen hover:underline dark:text-marigold'
                        )}
                      >
                        {acked ? 'Acknowledged' : 'Mark acknowledged'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel-surface p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-evergreen dark:text-marigold" />
              <h2 className="font-display text-base font-bold text-ink">Upcoming holidays</h2>
            </div>
            <div className="space-y-2.5">
              {upcomingHolidays.map((h) => (
                <div key={h.id} className="flex items-center gap-3 rounded-control border border-line px-3 py-2.5">
                  <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-control bg-evergreen-soft text-evergreen dark:text-[#9FD3C5]">
                    <span className="text-[10px] font-medium leading-none">{formatDate(h.date, { month: 'short' })}</span>
                    <span className="font-display text-sm font-bold leading-tight">{formatDate(h.date, { day: 'numeric' })}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-ink">{h.name}</p>
                    <p className="truncate text-[11px] text-ink-muted">{h.description}</p>
                  </div>
                  <Badge tone="neutral">{h.type}</Badge>
                </div>
              ))}
            </div>
          </section>

          {celebrations.length > 0 && (
            <section className="panel-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-ink">Celebrations today</h2>
                <Cake className="h-4 w-4 text-marigold" />
              </div>
              <p className="text-xs text-ink-secondary">
                {celebrations.map((e) => (e.birthdayToday ? `${e.firstName}’s birthday` : `${e.firstName}’s 5-year anniversary`)).join(' · ')}
              </p>
              <Button size="sm" variant="accent" className="w-full" onClick={() => triggerCelebration('Sent wishes to Elena and Amara')}>
                <Sparkles className="h-3.5 w-3.5" />
                Send wishes
              </Button>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};
