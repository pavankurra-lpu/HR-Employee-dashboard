import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { HIRING_TREND_DATA, WEEKLY_ATTENDANCE_DATA } from '../../data/seed';
import { Avatar, Button } from '../../components/ui/Primitives';
import { TODAY, cn, formatCurrency, formatDate } from '../../utils/helpers';

export const OverviewPage: React.FC = () => {
  const {
    employees,
    departments,
    attendance,
    leaveRequests,
    expenses,
    tickets,
    jobs,
    payrollRuns,
    theme,
    getEmployee,
    reviewLeaveRequest,
    reviewExpense,
    updateTicketStatus,
    setActiveRoute,
    triggerCelebration,
  } = useAppStore();

  const [inboxFilter, setInboxFilter] = useState<'all' | 'leave' | 'expense' | 'ticket'>('all');

  const activeEmployees = useMemo(() => employees.filter((e) => e.status !== 'inactive'), [employees]);
  const todayLogs = useMemo(() => attendance.filter((a) => a.date === TODAY), [attendance]);
  const presentToday = todayLogs.filter((a) => a.status === 'present' || a.status === 'late').length;
  const onLeaveCount = activeEmployees.filter((e) => e.status === 'on_leave').length;
  const openPositions = jobs.filter((j) => j.status === 'open').reduce((s, j) => s + j.openings, 0);
  const currentPayroll = payrollRuns[payrollRuns.length - 1];
  const celebrations = employees.filter((e) => e.birthdayToday || e.anniversaryToday);

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'pending');
  const pendingExpenses = expenses.filter((x) => x.status === 'pending');
  const openTickets = tickets.filter((t) => t.status === 'open' || t.status === 'in_progress');
  const totalInbox = pendingLeaves.length + pendingExpenses.length + openTickets.length;

  const inboxItems = useMemo(() => {
    const items: Array<{
      key: string;
      kind: 'leave' | 'expense' | 'ticket';
      employeeId: string;
      typeText: string;
      typeTone: string;
      title: string;
      meta: string;
      approveLabel: string;
      onApprove: () => void;
      onDecline?: () => void;
    }> = [
      ...pendingLeaves.map((req) => ({
        key: `lv-${req.id}`,
        kind: 'leave' as const,
        employeeId: req.employeeId,
        typeText: 'Leave',
        typeTone: 'text-warning-text',
        title: `${req.type[0].toUpperCase() + req.type.slice(1)} leave for ${req.days} ${req.days === 1 ? 'day' : 'days'}`,
        meta: `${formatDate(req.startDate, { month: 'short', day: 'numeric' })} to ${formatDate(req.endDate, { month: 'short', day: 'numeric' })} · ${req.reason}`,
        approveLabel: 'Approve',
        onApprove: () => reviewLeaveRequest(req.id, 'approved', 'Approved from overview'),
        onDecline: () => reviewLeaveRequest(req.id, 'rejected', 'Declined from overview'),
      })),
      ...pendingExpenses.map((exp) => ({
        key: `ex-${exp.id}`,
        kind: 'expense' as const,
        employeeId: exp.employeeId,
        typeText: 'Expense',
        typeTone: 'text-accent-text',
        title: `${exp.title} (${formatCurrency(exp.amount)})`,
        meta: `${exp.category} · ${exp.receiptName}`,
        approveLabel: 'Approve',
        onApprove: () => reviewExpense(exp.id, 'approved', 'Approved for next payroll'),
        onDecline: () => reviewExpense(exp.id, 'rejected', 'Please attach an itemized receipt'),
      })),
      ...openTickets.map((t) => ({
        key: `tk-${t.id}`,
        kind: 'ticket' as const,
        employeeId: t.employeeId,
        typeText: t.priority === 'urgent' || t.priority === 'high' ? 'Urgent ticket' : 'Ticket',
        typeTone: t.priority === 'urgent' || t.priority === 'high' ? 'text-danger-text' : 'text-ink-muted',
        title: t.subject,
        meta: `${t.category} · Ticket ${t.id}`,
        approveLabel: 'Resolve',
        onApprove: () => updateTicketStatus(t.id, 'resolved'),
      })),
    ];
    return inboxFilter === 'all' ? items : items.filter((i) => i.kind === inboxFilter);
  }, [pendingLeaves, pendingExpenses, openTickets, inboxFilter, reviewLeaveRequest, reviewExpense, updateTicketStatus]);

  const axisColor = theme === 'dark' ? '#9CA3AF' : '#6B7280';
  const gridColor = theme === 'dark' ? '#2B3038' : '#E5E7EB';

  const stats = [
    { label: 'Headcount', value: String(activeEmployees.length), note: `${departments.length} departments` },
    { label: 'Present today', value: String(presentToday), note: `${Math.round((presentToday / Math.max(1, activeEmployees.length)) * 100)}% of active team` },
    { label: 'On leave', value: String(onLeaveCount), note: `${pendingLeaves.length} pending requests` },
    { label: 'Open roles', value: String(openPositions), note: `${jobs.filter((j) => j.status === 'open').length} active postings` },
    { label: 'Monthly payroll', value: formatCurrency(currentPayroll?.totalGross ?? 0), note: currentPayroll?.status === 'processed' ? 'Processed' : 'Ready for review' },
  ];

  return (
    <div className="space-y-10">
      {/* Plain title — no gradient hero, no eyebrow pill */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">Good evening, Maya</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {formatDate(TODAY, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setActiveRoute('payroll')}>Review payroll</Button>
          <Button variant="primary" onClick={() => setActiveRoute('employees')}>Employees</Button>
        </div>
      </div>

      {/* Spacious flat key numbers — no bordered boxes, no dividers */}
      <section aria-label="Key metrics" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
        {stats.map((s) => (
          <div key={s.label} className="space-y-1">
            <p className="text-xs font-medium text-ink-muted">{s.label}</p>
            <p className="text-2xl sm:text-[28px] font-bold text-ink tabular-nums">{s.value}</p>
            <p className="text-xs text-ink-secondary">{s.note}</p>
          </div>
        ))}
      </section>

      {/* Main content: Approval list + Celebrations & Departments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-8 bg-surface rounded-panel p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-ink">
              Waiting for review <span className="font-normal text-ink-muted text-sm">({totalInbox})</span>
            </h2>
            <div className="flex items-center gap-1 overflow-x-auto max-w-full">
              {(
                [
                  { id: 'all', label: 'All', count: totalInbox },
                  { id: 'leave', label: 'Leave', count: pendingLeaves.length },
                  { id: 'expense', label: 'Expenses', count: pendingExpenses.length },
                  { id: 'ticket', label: 'Tickets', count: openTickets.length },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setInboxFilter(f.id)}
                  className={cn(
                    'rounded-control px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                    inboxFilter === f.id ? 'bg-accent-soft text-accent-text' : 'text-ink-secondary hover:bg-surface-muted'
                  )}
                >
                  {f.label} ({f.count})
                </button>
              ))}
            </div>
          </div>

          {inboxItems.length === 0 ? (
            <p className="py-8 text-sm text-ink-muted text-center">No pending items in this view</p>
          ) : (
            <div className="space-y-5">
              {inboxItems.map((item) => {
                const emp = getEmployee(item.employeeId);
                return (
                  <div
                    key={item.key}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <Avatar firstName={emp?.firstName ?? 'P'} lastName={emp?.lastName ?? 'H'} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-sm font-semibold text-ink">{emp ? `${emp.firstName} ${emp.lastName}` : 'Member'}</span>
                          <span className={cn('text-xs font-medium', item.typeTone)}>{item.typeText}</span>
                        </div>
                        <p className="text-sm text-ink mt-0.5 break-words">{item.title}</p>
                        <p className="text-xs text-ink-muted break-words">{item.meta}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.onDecline && (
                        <Button size="sm" variant="secondary" onClick={item.onDecline}>
                          <X className="h-3.5 w-3.5" /> Decline
                        </Button>
                      )}
                      <Button size="sm" variant="primary" onClick={item.onApprove}>
                        <Check className="h-3.5 w-3.5" /> {item.approveLabel}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="lg:col-span-4 space-y-8">
          <section className="bg-surface rounded-panel p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">Departments</h2>
            <div className="space-y-3">
              {departments.map((d) => {
                const count = activeEmployees.filter((e) => e.department === d.id).length;
                const pct = Math.round((count / Math.max(1, activeEmployees.length)) * 100);
                return (
                  <div key={d.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{d.name}</span>
                      <span className="tabular-nums text-ink-secondary">{count} ({pct}%)</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-surface rounded-panel p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-ink">Celebrations today</h2>
            {celebrations.length === 0 ? (
              <p className="text-sm text-ink-muted">No birthdays or anniversaries today</p>
            ) : (
              <>
                <div className="space-y-3">
                  {celebrations.map((emp) => (
                    <div key={emp.id} className="flex items-center gap-3">
                      <Avatar firstName={emp.firstName} lastName={emp.lastName} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">{emp.firstName} {emp.lastName}</p>
                        <p className="text-xs text-ink-muted">{emp.birthdayToday ? 'Birthday today' : '5-year work anniversary'}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button size="sm" variant="secondary" className="w-full" onClick={() => triggerCelebration('Wishes sent to Elena and Amara')}>
                  Send wishes
                </Button>
              </>
            )}
          </section>
        </aside>
      </div>

      {/* Clean flat charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-surface rounded-panel p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Headcount trend</h2>
          <p className="text-xs text-ink-muted mt-0.5 mb-5">Last 6 months</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HIRING_TREND_DATA} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis domain={[30, 44]} tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: 12 }} />
                <Area type="monotone" dataKey="headcount" stroke="#2563EB" strokeWidth={2} fill={theme === 'dark' ? '#1E3A5F' : '#EFF6FF'} name="Headcount" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-surface rounded-panel p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Weekly attendance</h2>
          <p className="text-xs text-ink-muted mt-0.5 mb-5">Present, late, and leave</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_ATTENDANCE_DATA} margin={{ top: 8, right: 8, left: -24, bottom: 0 }} barCategoryGap="28%">
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: 12 }} />
                <Bar dataKey="present" stackId="a" fill="#2563EB" name="Present" />
                <Bar dataKey="late" stackId="a" fill={theme === 'dark' ? '#6B7280' : '#9CA3AF'} name="Late" />
                <Bar dataKey="leave" stackId="a" fill={theme === 'dark' ? '#374151' : '#D1D5DB'} name="Leave" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
