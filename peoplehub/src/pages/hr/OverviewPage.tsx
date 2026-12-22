import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Cake,
  CalendarOff,
  Check,
  CheckCircle2,
  LifeBuoy,
  Receipt,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { WEEKLY_ATTENDANCE_DATA } from '../../data/seed';
import { Avatar, Badge, Button, CountUp, EmptyState } from '../../components/ui/Primitives';
import { TODAY, cn, formatCurrency, formatDate } from '../../utils/helpers';

// Ensure chart animation runs only once per session load
let attendanceChartAnimated = false;

type AttentionFilter = 'all' | 'leave' | 'expense' | 'ticket';

interface AttentionItem {
  key: string;
  kind: 'leave' | 'expense' | 'ticket';
  id: string;
  employeeId: string;
  title: string;
  meta: string;
  pill: string;
  pillTone: 'warning' | 'danger' | 'brand';
  urgent?: boolean;
  onApprove: () => void;
  onDecline?: () => void;
  approveLabel: string;
}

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

  const [filter, setFilter] = useState<AttentionFilter>('all');
  const [animateChart] = useState(() => !attendanceChartAnimated);

  useEffect(() => {
    attendanceChartAnimated = true;
  }, []);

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

  const attentionItems: AttentionItem[] = useMemo(() => {
    const leaveRows: AttentionItem[] = pendingLeaves.map((req) => ({
      key: `leave-${req.id}`,
      kind: 'leave',
      id: req.id,
      employeeId: req.employeeId,
      title: `${req.type[0].toUpperCase() + req.type.slice(1)} leave request · ${req.days} ${req.days === 1 ? 'day' : 'days'}`,
      meta: `${formatDate(req.startDate, { month: 'short', day: 'numeric' })} – ${formatDate(req.endDate, { month: 'short', day: 'numeric' })} · ${req.reason}`,
      pill: 'Leave',
      pillTone: 'warning',
      onApprove: () => reviewLeaveRequest(req.id, 'approved', 'Approved from overview.'),
      onDecline: () => reviewLeaveRequest(req.id, 'rejected', 'Declined from overview.'),
      approveLabel: 'Approve',
    }));

    const expenseRows: AttentionItem[] = pendingExpenses.map((exp) => ({
      key: `expense-${exp.id}`,
      kind: 'expense',
      id: exp.id,
      employeeId: exp.employeeId,
      title: `${exp.title} · ${formatCurrency(exp.amount)}`,
      meta: `${exp.category} · ${formatDate(exp.date, { month: 'short', day: 'numeric' })} · ${exp.receiptName}`,
      pill: 'Expense',
      pillTone: 'brand',
      onApprove: () => reviewExpense(exp.id, 'approved', 'Reimbursement approved.'),
      onDecline: () => reviewExpense(exp.id, 'rejected', 'Please attach an itemized receipt.'),
      approveLabel: 'Approve',
    }));

    const ticketRows: AttentionItem[] = openTickets.map((t) => ({
      key: `ticket-${t.id}`,
      kind: 'ticket',
      id: t.id,
      employeeId: t.employeeId,
      title: t.subject,
      meta: `${t.category} · #${t.id} · ${t.description}`,
      pill: t.priority === 'urgent' || t.priority === 'high' ? 'Urgent ticket' : 'Ticket',
      pillTone: t.priority === 'urgent' || t.priority === 'high' ? 'danger' : 'brand',
      urgent: t.priority === 'urgent' || t.priority === 'high',
      onApprove: () => updateTicketStatus(t.id, 'resolved'),
      approveLabel: 'Resolve',
    }));

    const all = [...leaveRows, ...expenseRows, ...ticketRows];
    return filter === 'all' ? all : all.filter((i) => i.kind === filter);
  }, [pendingLeaves, pendingExpenses, openTickets, filter, reviewLeaveRequest, reviewExpense, updateTicketStatus]);

  const totalPending = pendingLeaves.length + pendingExpenses.length + openTickets.length;

  const deptSplit = useMemo(() => {
    const total = Math.max(1, activeEmployees.length);
    return departments
      .map((d) => {
        const count = activeEmployees.filter((e) => e.department === d.id).length;
        return {
          id: d.id,
          name: d.name,
          count,
          pct: Math.round((count / total) * 100),
          color: theme === 'dark' && d.color === '#123C35' ? '#3A9481' : d.color,
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [departments, activeEmployees, theme]);

  // Colors tuned for both light & dark modes
  const barColors = theme === 'dark'
    ? { present: '#2F8271', late: '#F2B33D', leave: '#5D7A71', grid: 'rgba(236,241,238,0.08)', tick: '#8DA29B' }
    : { present: '#123C35', late: '#F2B33D', leave: '#9BB2AA', grid: 'rgba(21,33,30,0.08)', tick: '#5E706A' };

  const kindIcon = (kind: AttentionItem['kind']) => {
    if (kind === 'leave') return <CalendarOff className="h-3.5 w-3.5" />;
    if (kind === 'expense') return <Receipt className="h-3.5 w-3.5" />;
    return <LifeBuoy className="h-3.5 w-3.5" />;
  };

  const metrics = [
    { label: 'Headcount', value: activeEmployees.length, note: `${departments.length} departments`, key: 'ov-hc' },
    { label: 'Present today', value: presentToday, note: `${Math.round((presentToday / Math.max(1, activeEmployees.length)) * 100)}% of team`, key: 'ov-pr' },
    { label: 'On leave', value: onLeaveCount, note: `${pendingLeaves.length} pending`, key: 'ov-lv' },
    { label: 'Open roles', value: openPositions, note: `${jobs.filter((j) => j.status === 'open').length} postings`, key: 'ov-op' },
    { label: 'Monthly payroll', value: currentPayroll?.totalGross ?? 0, prefix: '$', note: currentPayroll?.status === 'processed' ? 'Processed' : 'In review', key: 'ov-pay' },
  ];

  return (
    <div className="space-y-6">
      {/* Paper-grain Overview Header (only other place with grain besides Login) */}
      <header className="paper-grain overflow-hidden rounded-panel border border-line bg-surface px-5 py-5 sm:px-6 sm:py-6">
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-ink-muted">
              {formatDate(TODAY, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-[30px] font-bold tracking-tight text-ink leading-tight">
              Good evening, Maya
            </h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="secondary" onClick={() => setActiveRoute('payroll')}>
              Review payroll
            </Button>
            <Button variant="primary" onClick={() => setActiveRoute('employees')}>
              Open directory
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* 1. Needs your attention — Action first */}
      <section className="panel-surface overflow-hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="font-display text-base sm:text-lg font-bold text-ink">Needs your attention</h2>
            <Badge tone={totalPending > 0 ? 'warning' : 'success'} dot>
              {totalPending} open
            </Badge>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'All', count: totalPending },
                { id: 'leave', label: 'Leave', count: pendingLeaves.length },
                { id: 'expense', label: 'Expenses', count: pendingExpenses.length },
                { id: 'ticket', label: 'Tickets', count: openTickets.length },
              ] as const
            ).map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-control px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                    active
                      ? 'bg-evergreen text-[#F4F7F5]'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  )}
                >
                  <span>{f.label}</span>
                  <span className={cn('tabular-nums text-[11px]', active ? 'text-marigold font-semibold' : 'text-ink-muted')}>
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-line overflow-hidden">
          <AnimatePresence initial={false}>
            {attentionItems.length === 0 ? (
              <motion.div
                key="all-clear"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6"
              >
                <EmptyState
                  icon={<CheckCircle2 className="h-5 w-5" />}
                  title="Nothing waiting on you"
                  description="All items in this view have been handled. Use Undo in the notification bar if you need to reverse a decision."
                />
              </motion.div>
            ) : (
              attentionItems.map((item) => {
                const emp = getEmployee(item.employeeId);
                return (
                  <motion.div
                    key={item.key}
                    layout
                    initial={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 56, height: 0, paddingTop: 0, paddingBottom: 0 }}
                    transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-3.5 hover:bg-canvas/50 transition-colors overflow-hidden"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      <Avatar
                        firstName={emp?.firstName ?? 'P'}
                        lastName={emp?.lastName ?? 'H'}
                        color={emp?.avatarColor}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-ink">
                            {emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'}
                          </span>
                          <Badge tone={item.pillTone} dot={item.urgent}>
                            {kindIcon(item.kind)}
                            {item.pill}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-sm text-ink truncate">{item.title}</p>
                        <p className="text-xs text-ink-muted truncate">{item.meta}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 sm:pl-4">
                      {item.onDecline && (
                        <Button size="sm" variant="secondary" onClick={item.onDecline}>
                          <X className="h-3.5 w-3.5 text-coral" />
                          Decline
                        </Button>
                      )}
                      <Button size="sm" variant="primary" onClick={item.onApprove}>
                        <Check className="h-3.5 w-3.5" />
                        {item.approveLabel}
                      </Button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 2. Compact strip of key numbers */}
      <section className="panel-surface grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 overflow-hidden">
        {metrics.map((m, idx) => (
          <div
            key={m.label}
            className={cn(
              'px-5 py-4 min-w-0 border-line',
              idx >= 2 && 'border-t lg:border-t-0',
              idx === 2 && 'sm:border-t-0',
              idx % 2 === 1 && 'border-l lg:border-l',
              idx > 0 && 'lg:border-l',
              idx === 4 && 'col-span-2 sm:col-span-1 border-l-0 sm:border-l'
            )}
          >
            <p className="text-xs font-medium text-ink-muted truncate">{m.label}</p>
            <p className="mt-1 font-display text-2xl sm:text-[26px] font-bold text-ink leading-tight tracking-tight truncate">
              <CountUp value={m.value} prefix={m.prefix} onceKey={m.key} />
            </p>
            <p className="mt-1 text-xs text-ink-secondary truncate">{m.note}</p>
          </div>
        ))}
      </section>

      {/* 3. One large attendance chart + narrow side column (Department split & Celebrations) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Large Attendance Chart */}
        <section className="lg:col-span-8 panel-surface p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">Weekly attendance</h2>
              <p className="text-xs text-ink-muted">Daily headcount across present, late, and approved leave</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: barColors.present }} />
                Present
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: barColors.late }} />
                Late
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: barColors.leave }} />
                On leave
              </span>
            </div>
          </div>

          <div className="h-[300px] sm:h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_ATTENDANCE_DATA} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="24%">
                <CartesianGrid stroke={barColors.grid} vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: barColors.tick, fontFamily: 'Instrument Sans' }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: barColors.tick, fontFamily: 'Instrument Sans' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(18,60,53,0.05)' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    fontSize: 12,
                    fontFamily: 'Instrument Sans',
                    boxShadow: '0 8px 24px rgba(10, 22, 19, 0.14)',
                  }}
                />
                <Bar isAnimationActive={animateChart} animationDuration={550} dataKey="present" stackId="a" fill={barColors.present} name="Present" />
                <Bar isAnimationActive={animateChart} animationDuration={550} dataKey="late" stackId="a" fill={barColors.late} name="Late" />
                <Bar isAnimationActive={animateChart} animationDuration={550} dataKey="leave" stackId="a" fill={barColors.leave} radius={[4, 4, 0, 0]} name="On leave" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Narrow Side Column: Department Split + Celebrations */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Department split */}
          <section className="panel-surface p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-ink">Department split</h2>
              <span className="text-xs text-ink-muted tabular-nums">{activeEmployees.length} total</span>
            </div>
            <div className="space-y-3">
              {deptSplit.map((d) => (
                <div key={d.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink truncate">{d.name}</span>
                    <span className="tabular-nums text-ink-secondary shrink-0">
                      <span className="font-semibold text-ink">{d.count}</span> ({d.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${d.pct}%`, backgroundColor: d.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Celebrations */}
          <section className="panel-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink">Celebrations today</h2>
              <Cake className="h-4 w-4 text-marigold shrink-0" />
            </div>

            {celebrations.length === 0 ? (
              <p className="text-xs text-ink-muted">No birthdays or anniversaries today.</p>
            ) : (
              <div className="space-y-3">
                {celebrations.map((emp) => (
                  <div key={emp.id} className="flex items-center gap-3">
                    <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{emp.firstName} {emp.lastName}</p>
                      <p className="truncate text-xs text-ink-muted">
                        {emp.birthdayToday ? 'Birthday today' : '5-year work anniversary'}
                      </p>
                    </div>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="accent"
                  className="w-full"
                  onClick={() => triggerCelebration('Wishes sent to Elena and Amara')}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Send office wishes
                </Button>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};
