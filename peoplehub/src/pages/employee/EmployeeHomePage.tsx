import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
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
import { Badge, Button, Card, ProgressBar } from '../../components/ui/Primitives';
import { TODAY, formatCurrency, formatDate, formatDuration } from '../../utils/helpers';

export const EmployeeHomePage: React.FC = () => {
  const {
    currentUser,
    activeClock,
    clockIn,
    clockOut,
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
  const isClockedIn = activeClock?.employeeId === currentUser.id;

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

  const myGoals = goals.filter((g) => g.employeeId === currentUser.id);
  const myPendingLeaves = leaveRequests.filter((l) => l.employeeId === currentUser.id && l.status === 'pending');
  const myLatestPayslip = payslips.filter((p) => p.employeeId === currentUser.id).sort((a, b) => b.month.localeCompare(a.month))[0];
  const myActiveCourses = enrollments.filter((e) => e.employeeId === currentUser.id && e.status !== 'completed');
  const upcomingHolidays = holidays.filter((h) => h.date >= TODAY).slice(0, 3);
  const celebrations = employees.filter((e) => e.birthdayToday || e.anniversaryToday);

  const annualLeft = currentUser.leaveBalance.annual.total - currentUser.leaveBalance.annual.used;
  const sickLeft = currentUser.leaveBalance.sick.total - currentUser.leaveBalance.sick.used;
  const casualLeft = currentUser.leaveBalance.casual.total - currentUser.leaveBalance.casual.used;

  return (
    <div className="space-y-6">
      {/* Hero Banner with Live Clock In/Out */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-brand-200/70 bg-surface mesh-hero grain-overlay p-6 sm:p-8 shadow-soft dark:border-brand-500/25"
      >
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <Badge tone="brand" dot>{currentUser.workMode} · {currentUser.location}</Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
              Good evening, {currentUser.firstName}
            </h1>
            <p className="text-sm text-ink-secondary max-w-xl">
              {formatDate(TODAY, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} · You have {myPendingLeaves.length} pending leave request(s) and {myActiveCourses.length} active learning track(s).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 rounded-2xl border border-line bg-surface/85 backdrop-blur-md p-4 shadow-soft">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <Clock className="h-3.5 w-3.5" />
                {isClockedIn ? 'Active Shift' : 'Shift Timer'}
              </div>
              <div className="mt-1 font-display text-2xl font-extrabold tabular-nums text-ink">
                {formatDuration(elapsed)}
              </div>
              <div className="text-[11px] text-ink-muted">
                {isClockedIn ? 'Status: Clocked in' : 'Ready to clock in'}
              </div>
            </div>
            <Button
              size="lg"
              variant={isClockedIn ? 'danger' : 'gradient'}
              onClick={isClockedIn ? clockOut : clockIn}
              className="sm:min-w-[140px]"
            >
              {isClockedIn ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
              {isClockedIn ? 'Clock Out' : 'Clock In'}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Apply for Leave', desc: `${annualLeft} annual days left`, icon: CalendarOff, route: 'my-leave', accent: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' },
          { label: 'Latest Payslip', desc: myLatestPayslip ? formatCurrency(myLatestPayslip.netPay) : 'View payslips', icon: CreditCard, route: 'my-payroll', accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
          { label: 'Submit Expense', desc: 'Upload receipt claim', icon: Receipt, route: 'my-expenses', accent: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-300' },
          { label: 'Update Goals', desc: `${myGoals.length} active OKRs`, icon: Award, route: 'my-performance', accent: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300' },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div key={item.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card hover onClick={() => setActiveRoute(item.route)} className="p-4 h-full flex flex-col justify-between">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.accent}`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-ink">{item.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5">{item.desc}</p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Leave balances & My Goals */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-sm font-bold text-ink">My Leave Balance</h3>
                <p className="text-xs text-ink-muted">Live balance synced with HR approvals</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setActiveRoute('my-leave')}>Request Time Off</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Annual Leave', left: annualLeft, total: currentUser.leaveBalance.annual.total, color: 'bg-brand-600' },
                { label: 'Sick Leave', left: sickLeft, total: currentUser.leaveBalance.sick.total, color: 'bg-cyan-500' },
                { label: 'Casual Leave', left: casualLeft, total: currentUser.leaveBalance.casual.total, color: 'bg-violet-500' },
              ].map((b) => (
                <div key={b.label} className="rounded-2xl border border-line bg-surface-muted/40 p-4">
                  <div className="text-xs font-medium text-ink-secondary">{b.label}</div>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    <span className="font-display text-2xl font-extrabold text-ink tabular-nums">{b.left}</span>
                    <span className="text-xs text-ink-muted">/ {b.total} days</span>
                  </div>
                  <ProgressBar value={(b.left / b.total) * 100} color={b.color} className="mt-3" height="h-1.5" />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-sm font-bold text-ink">My Tasks & H2 Goals</h3>
                <p className="text-xs text-ink-muted">Review window closes Jan 15, 2027</p>
              </div>
              <button onClick={() => setActiveRoute('my-performance')} className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
                Manage goals
              </button>
            </div>
            <div className="space-y-3">
              {myGoals.map((g) => (
                <div key={g.id} className="rounded-2xl border border-line p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className={`h-4 w-4 shrink-0 ${g.status === 'completed' ? 'text-emerald-500' : 'text-ink-muted'}`} />
                      <span className="truncate text-sm font-semibold text-ink">{g.title}</span>
                    </div>
                    <Badge tone={g.status === 'completed' ? 'success' : g.status === 'at_risk' ? 'danger' : 'brand'}>
                      {g.progress}%
                    </Badge>
                  </div>
                  <ProgressBar value={g.progress} className="mt-2.5" height="h-1.5" />
                  <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
                    <span>{g.category}</span>
                    <span>Due {formatDate(g.dueDate, { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right rail: Announcements, Holidays, Celebrations */}
        <div className="lg:col-span-5 space-y-5">
          {celebrations.length > 0 && (
            <Card className="p-4 border-brand-200/70 dark:border-brand-500/25 mesh-hero">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-ink flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                    Celebrations Today
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {celebrations.map((e) => (e.birthdayToday ? `🎂 ${e.firstName}’s Birthday` : `🎉 ${e.firstName}’s 5yr Anniversary`)).join(' · ')}
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => triggerCelebration('Sent warm wishes to Elena & Amara! 🎉')}>
                  Celebrate
                </Button>
              </div>
            </Card>
          )}

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Megaphone className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <h3 className="font-display text-sm font-bold text-ink">Company Announcements</h3>
            </div>
            <div className="space-y-3">
              {announcements.slice(0, 3).map((ann) => {
                const acked = ann.acknowledgedBy.includes(currentUser.id);
                return (
                  <div key={ann.id} className="rounded-2xl border border-line bg-surface-muted/40 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={ann.category === 'Celebration' ? 'success' : 'brand'}>{ann.category}</Badge>
                      <span className="text-[10px] text-ink-muted">{formatDate(ann.createdAt, { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <h4 className="mt-2 text-xs font-bold text-ink">{ann.title}</h4>
                    <p className="mt-1 text-[11px] text-ink-secondary line-clamp-2">{ann.body}</p>
                    <div className="mt-2.5 flex justify-end">
                      <button
                        onClick={() => toggleAcknowledgeAnnouncement(ann.id)}
                        className={`text-[11px] font-semibold transition-colors ${acked ? 'text-emerald-600 dark:text-emerald-400' : 'text-brand-600 hover:underline dark:text-brand-400'}`}
                      >
                        {acked ? '✓ Acknowledged' : 'Mark acknowledged'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              <h3 className="font-display text-sm font-bold text-ink">Upcoming Holidays</h3>
            </div>
            <div className="space-y-2.5">
              {upcomingHolidays.map((h) => (
                <div key={h.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
                  <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    <span className="text-[9px] font-bold uppercase leading-none">{formatDate(h.date, { month: 'short' })}</span>
                    <span className="font-display text-sm font-extrabold leading-tight">{formatDate(h.date, { day: 'numeric' })}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-ink">{h.name}</p>
                    <p className="truncate text-[11px] text-ink-muted">{h.description}</p>
                  </div>
                  <Badge tone={h.type === 'Public' ? 'cyan' : 'brand'}>{h.type}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
