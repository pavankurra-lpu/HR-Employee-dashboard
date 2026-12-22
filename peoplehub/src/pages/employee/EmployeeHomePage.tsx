import React, { useEffect, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Button, ProgressBar } from '../../components/ui/Primitives';
import { TODAY, formatCurrency, formatDate, formatDuration } from '../../utils/helpers';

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
    leaveRequests,
    payslips,
    setActiveRoute,
  } = useAppStore();

  const [elapsed, setElapsed] = useState(0);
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

  const myGoals = goals.filter((g) => g.employeeId === currentUser.id);
  const myPendingLeaves = leaveRequests.filter((l) => l.employeeId === currentUser.id && l.status === 'pending');
  const myLatestPayslip = payslips
    .filter((p) => p.employeeId === currentUser.id)
    .sort((a, b) => b.month.localeCompare(a.month))[0];
  const upcomingHolidays = holidays.filter((h) => h.date >= TODAY).slice(0, 3);

  const annualLeft = currentUser.leaveBalance.annual.total - currentUser.leaveBalance.annual.used;
  const sickLeft = currentUser.leaveBalance.sick.total - currentUser.leaveBalance.sick.used;
  const casualLeft = currentUser.leaveBalance.casual.total - currentUser.leaveBalance.casual.used;

  return (
    <div className="space-y-10">
      {/* Plain title + clean clock-in control */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">Good evening, {currentUser.firstName}</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {formatDate(TODAY, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} · {shift?.name} ({shift?.startTime} to {shift?.endTime})
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-left sm:text-right">
            <p className="text-xs text-ink-muted">{isClockedIn ? 'Clocked in' : 'Not clocked in'}</p>
            <p className="text-xl font-bold tabular-nums text-ink">{formatDuration(elapsed)}</p>
          </div>
          <Button
            size="lg"
            variant={isClockedIn ? 'danger' : 'primary'}
            onClick={isClockedIn ? clockOut : clockIn}
          >
            {isClockedIn ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
            {isClockedIn ? 'Clock out' : 'Clock in'}
          </Button>
        </div>
      </div>

      {/* Leave balances — spaced flat columns */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { label: 'Annual leave', left: annualLeft, total: currentUser.leaveBalance.annual.total },
          { label: 'Sick leave', left: sickLeft, total: currentUser.leaveBalance.sick.total },
          { label: 'Casual leave', left: casualLeft, total: currentUser.leaveBalance.casual.total },
        ].map((b) => (
          <div key={b.label} className="bg-surface rounded-panel p-5 space-y-2.5">
            <p className="text-xs font-medium text-ink-muted">{b.label}</p>
            <p className="text-2xl font-bold text-ink tabular-nums">
              {b.left} <span className="text-sm font-normal text-ink-muted">of {b.total} days</span>
            </p>
            <ProgressBar value={(b.left / b.total) * 100} />
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Tasks & goals */}
        <section className="lg:col-span-7 bg-surface rounded-panel p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-ink">Goals and tasks</h2>
            <button onClick={() => setActiveRoute('my-performance')} className="text-xs font-medium text-accent-text hover:underline">
              View all
            </button>
          </div>
          <div className="space-y-4">
            {myGoals.map((g) => (
              <div key={g.id} className="space-y-2">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-ink">{g.title}</p>
                  <span className="text-xs text-ink-muted tabular-nums">{g.progress}%</span>
                </div>
                <ProgressBar value={g.progress} />
                <p className="text-xs text-ink-muted">{g.category} · Due {formatDate(g.dueDate, { month: 'short', day: 'numeric' })}</p>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <Button size="sm" variant="secondary" onClick={() => setActiveRoute('my-leave')}>
              Apply for leave ({myPendingLeaves.length} pending)
            </Button>
            {myLatestPayslip && (
              <Button size="sm" variant="secondary" onClick={() => setActiveRoute('my-payroll')}>
                Latest payslip ({formatCurrency(myLatestPayslip.netPay)})
              </Button>
            )}
          </div>
        </section>

        {/* Announcements & Holidays */}
        <aside className="lg:col-span-5 space-y-8">
          <section className="bg-surface rounded-panel p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">Announcements</h2>
            <div className="space-y-4">
              {announcements.slice(0, 3).map((ann) => {
                const acked = ann.acknowledgedBy.includes(currentUser.id);
                return (
                  <div key={ann.id} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-ink">{ann.title}</h3>
                      <span className="text-xs text-ink-muted shrink-0">{formatDate(ann.createdAt, { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <p className="text-xs text-ink-secondary leading-relaxed">{ann.body}</p>
                    <button
                      onClick={() => toggleAcknowledgeAnnouncement(ann.id)}
                      className={acked ? 'text-xs font-medium text-success-text' : 'text-xs font-medium text-accent-text hover:underline'}
                    >
                      {acked ? 'Acknowledged' : 'Mark acknowledged'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-surface rounded-panel p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-semibold text-ink">Upcoming holidays</h2>
            <div className="space-y-3">
              {upcomingHolidays.map((h) => (
                <div key={h.id} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-ink">{h.name}</span>
                  <span className="text-xs text-ink-muted whitespace-nowrap">{formatDate(h.date, { month: 'short', day: 'numeric' })}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
