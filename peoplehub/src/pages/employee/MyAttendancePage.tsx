import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Play, Square } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Badge, Button, Card, SectionHeader } from '../../components/ui/Primitives';
import { formatDate, formatDuration } from '../../utils/helpers';

export const MyAttendancePage: React.FC = () => {
  const { currentUser, attendance, shifts, activeClock, clockIn, clockOut } = useAppStore();
  const [elapsed, setElapsed] = useState(0);
  const isClockedIn = activeClock?.employeeId === currentUser.id;
  const myShift = shifts.find((s) => s.id === currentUser.shiftId);

  useEffect(() => {
    if (!isClockedIn || !activeClock) {
      setElapsed(0);
      return;
    }
    const tick = () => setElapsed(Date.now() - activeClock.startedAt);
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, [isClockedIn, activeClock]);

  const myLogs = attendance
    .filter((a) => a.employeeId === currentUser.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalHours = myLogs.reduce((s, r) => s + r.hoursWorked, 0).toFixed(1);
  const lateCount = myLogs.filter((r) => r.status === 'late').length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Attendance"
        subtitle="Track your clock-ins, shift schedule, and personal monthly attendance history."
        action={
          <Button variant={isClockedIn ? 'danger' : 'gradient'} onClick={isClockedIn ? clockOut : clockIn}>
            {isClockedIn ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
            {isClockedIn ? `Clock Out (${formatDuration(elapsed)})` : 'Clock In Now'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-xs font-medium text-ink-secondary">Assigned Shift</div>
          <div className="mt-1 font-display text-lg font-bold text-ink">{myShift?.name ?? 'Core Day'}</div>
          <div className="text-xs text-brand-600 dark:text-brand-400 font-semibold mt-0.5 tabular-nums">
            {myShift?.startTime} – {myShift?.endTime} ({myShift?.days})
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-medium text-ink-secondary">Logged Hours (Recent)</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-ink tabular-nums">{totalHours}h</div>
          <div className="text-xs text-ink-muted mt-0.5 flex items-center gap-1"><Clock className="h-3 w-3" /> Across {myLogs.length} working days</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-medium text-ink-secondary">Late Arrivals</div>
          <div className="mt-1 font-display text-2xl font-extrabold text-ink tabular-nums">{lateCount}</div>
          <div className="text-xs text-ink-muted mt-0.5 flex items-center gap-1"><Calendar className="h-3 w-3" /> {myShift?.graceMinutes ?? 15}m grace window</div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-surface-muted/50 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3">Date</th>
                <th className="px-4 py-3">Clock In</th>
                <th className="px-4 py-3">Clock Out</th>
                <th className="px-4 py-3">Work Mode</th>
                <th className="px-4 py-3">Hours</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {myLogs.map((r) => (
                <tr key={r.id} className="hover:bg-surface-muted/35">
                  <td className="px-5 py-3 text-xs font-bold text-ink">{formatDate(r.date, { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                  <td className="px-4 py-3 text-xs tabular-nums text-ink">{r.clockIn ?? '—'}</td>
                  <td className="px-4 py-3 text-xs tabular-nums text-ink">{r.clockOut ?? (r.clockIn ? 'In progress' : '—')}</td>
                  <td className="px-4 py-3 text-xs text-ink-secondary">{r.workMode}</td>
                  <td className="px-4 py-3 text-xs tabular-nums text-ink-secondary">{r.hoursWorked > 0 ? `${r.hoursWorked}h` : '—'}</td>
                  <td className="px-4 py-3">
                    <Badge tone={r.status === 'present' ? 'success' : r.status === 'late' ? 'warning' : r.status === 'on_leave' ? 'cyan' : 'danger'} dot>
                      {r.status.replace('_', ' ')}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
