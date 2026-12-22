import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
import {
  ArrowUpRight,
  Briefcase,
  Cake,
  CalendarOff,
  Check,
  CheckCircle2,
  LifeBuoy,
  Receipt,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { HIRING_TREND_DATA, WEEKLY_ATTENDANCE_DATA } from '../../data/seed';
import { Avatar, Badge, Button, CountUp, EmptyState, SpotlightPanel } from '../../components/ui/Primitives';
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
  const presentToday = todayLogs.filter((a) => a.status === 'present').length;
  const lateToday = todayLogs.filter((a) => a.status === 'late').length;
  const onLeaveCount = activeEmployees.filter((e) => e.status === 'on_leave').length;
  const attendancePct = Math.round(((presentToday + lateToday) / Math.max(1, activeEmployees.length)) * 100);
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
      title: string;
      meta: string;
      tone: 'apricot' | 'orchid' | 'danger';
      pill: string;
      approveLabel: string;
      onApprove: () => void;
      onDecline?: () => void;
    }> = [
      ...pendingLeaves.map((req) => ({
        key: `lv-${req.id}`,
        kind: 'leave' as const,
        employeeId: req.employeeId,
        title: `${req.type[0].toUpperCase() + req.type.slice(1)} leave · ${req.days}d`,
        meta: `${formatDate(req.startDate, { month: 'short', day: 'numeric' })} – ${formatDate(req.endDate, { month: 'short', day: 'numeric' })} · ${req.reason}`,
        tone: 'apricot' as const,
        pill: 'Leave',
        approveLabel: 'Approve',
        onApprove: () => reviewLeaveRequest(req.id, 'approved', 'Approved via overview inbox.'),
        onDecline: () => reviewLeaveRequest(req.id, 'rejected', 'Declined via overview inbox.'),
      })),
      ...pendingExpenses.map((exp) => ({
        key: `ex-${exp.id}`,
        kind: 'expense' as const,
        employeeId: exp.employeeId,
        title: `${exp.title} · ${formatCurrency(exp.amount)}`,
        meta: `${exp.category} · ${exp.receiptName}`,
        tone: 'orchid' as const,
        pill: 'Expense',
        approveLabel: 'Approve',
        onApprove: () => reviewExpense(exp.id, 'approved', 'Approved for next payroll.'),
        onDecline: () => reviewExpense(exp.id, 'rejected', 'Please attach itemized receipt.'),
      })),
      ...openTickets.map((t) => ({
        key: `tk-${t.id}`,
        kind: 'ticket' as const,
        employeeId: t.employeeId,
        title: t.subject,
        meta: `${t.category} · #${t.id}`,
        tone: t.priority === 'urgent' || t.priority === 'high' ? ('danger' as const) : ('orchid' as const),
        pill: t.priority === 'urgent' || t.priority === 'high' ? 'Urgent' : 'Ticket',
        approveLabel: 'Resolve',
        onApprove: () => updateTicketStatus(t.id, 'resolved'),
      })),
    ];
    return inboxFilter === 'all' ? items : items.filter((i) => i.kind === inboxFilter);
  }, [pendingLeaves, pendingExpenses, openTickets, inboxFilter, reviewLeaveRequest, reviewExpense, updateTicketStatus]);

  // SVG Attendance Ring geometry
  const ringR = 54;
  const ringC = 2 * Math.PI * ringR;
  const presentArc = (presentToday / Math.max(1, activeEmployees.length)) * ringC;
  const lateArc = (lateToday / Math.max(1, activeEmployees.length)) * ringC;
  const leaveArc = (onLeaveCount / Math.max(1, activeEmployees.length)) * ringC;

  const axisColor = theme === 'dark' ? '#9B8BAB' : '#7C6E8A';
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(28,18,36,0.08)';

  const kpis = [
    { label: 'Total headcount', value: activeEmployees.length, note: `${departments.length} departments`, icon: Users, tone: 'bg-orchid-soft text-orchid-ink', key: 'hr-hc' },
    { label: 'Open positions', value: openPositions, note: `${jobs.filter((j) => j.status === 'open').length} active roles`, icon: Briefcase, tone: 'bg-apricot-soft text-apricot-ink', key: 'hr-op' },
    { label: 'Pending inbox', value: totalInbox, note: `${pendingLeaves.length} leave · ${pendingExpenses.length} exp`, icon: CalendarOff, tone: 'bg-urgent-soft text-urgent-ink', key: 'hr-in' },
    { label: 'Monthly payroll', value: currentPayroll?.totalGross ?? 0, prefix: '$', note: currentPayroll?.status === 'processed' ? 'Processed' : 'Ready for review', icon: Wallet, tone: 'bg-mint-soft text-mint-ink', key: 'hr-pay' },
  ];

  const kindIcon = (kind: 'leave' | 'expense' | 'ticket') => {
    if (kind === 'leave') return <CalendarOff className="h-3 w-3" />;
    if (kind === 'expense') return <Receipt className="h-3 w-3" />;
    return <LifeBuoy className="h-3 w-3" />;
  };

  return (
    <div className="space-y-5">
      {/* 1. Aurora Hero with Today's Attendance Ring */}
      <SpotlightPanel dark className="rounded-[24px] bg-plum text-[#F7F3FA] film-grain border border-white/10 shadow-glass p-5 sm:p-7">
        {/* Ambient aurora glow */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-12 h-72 w-72 rounded-full bg-orchid/35 blur-[90px] aurora-blob-a" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-apricot/25 blur-[90px] aurora-blob-b" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-xs font-medium text-[#E8DFEF]">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              {formatDate(TODAY, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <h1 className="font-display text-3xl sm:text-[36px] font-bold tracking-tight leading-[1.08] text-white">
              Good evening, Maya
            </h1>
            <p className="text-sm text-[#CFC3DA] leading-relaxed">
              {totalInbox} items are waiting for review across leave, expenses, and helpdesk. December payroll is ready to verify.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button variant="primary" onClick={() => setActiveRoute('payroll')}>
                Review payroll
                <ArrowUpRight className="h-4 w-4" />
              </Button>
              <button
                onClick={() => setActiveRoute('employees')}
                className="inline-flex items-center gap-2 rounded-control border border-white/18 bg-white/[0.07] px-4 py-2 text-sm font-semibold text-white hover:bg-white/[0.13] transition-colors"
              >
                Directory
              </button>
            </div>
          </div>

          {/* Animated Attendance Ring Card */}
          <div className="flex items-center gap-5 rounded-[20px] border border-white/12 bg-white/[0.06] backdrop-blur-md p-4 sm:p-5 shrink-0 self-start lg:self-auto">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                <circle cx="64" cy="64" r={ringR} stroke="rgba(255,255,255,0.10)" strokeWidth="11" fill="none" />
                <motion.circle
                  cx="64" cy="64" r={ringR} stroke="#35B58A" strokeWidth="11" strokeLinecap="round" fill="none"
                  strokeDasharray={`${presentArc} ${ringC}`}
                  initial={{ strokeDashoffset: ringC }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.circle
                  cx="64" cy="64" r={ringR} stroke="#FF9A62" strokeWidth="11" strokeLinecap="round" fill="none"
                  strokeDasharray={`${lateArc} ${ringC}`}
                  strokeDashoffset={-presentArc}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.4 }}
                />
                <motion.circle
                  cx="64" cy="64" r={ringR} stroke="#B65FCF" strokeWidth="11" strokeLinecap="round" fill="none"
                  strokeDasharray={`${leaveArc} ${ringC}`}
                  strokeDashoffset={-(presentArc + lateArc)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-bold text-white tabular-nums">
                  <CountUp value={attendancePct} suffix="%" onceKey="ov-att-ring" />
                </span>
                <span className="text-[10px] text-[#BFB2CC]">present</span>
              </div>
            </div>

            <div className="space-y-2 text-xs min-w-[110px]">
              <p className="font-display text-xs font-semibold text-white">Today’s pulse</p>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[#D5C9DF]"><span className="h-2 w-2 rounded-full bg-mint" /> On time</span>
                <span className="font-bold text-white tabular-nums">{presentToday}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[#D5C9DF]"><span className="h-2 w-2 rounded-full bg-apricot" /> Late</span>
                <span className="font-bold text-white tabular-nums">{lateToday}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[#D5C9DF]"><span className="h-2 w-2 rounded-full bg-orchid" /> Leave</span>
                <span className="font-bold text-white tabular-nums">{onLeaveCount}</span>
              </div>
            </div>
          </div>
        </div>
      </SpotlightPanel>

      {/* 2. Key Numbers Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <SpotlightPanel key={k.label} className="panel-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-ink-muted">{k.label}</p>
                  <p className="mt-1.5 font-display text-3xl font-bold text-ink tracking-tight">
                    <CountUp value={k.value} prefix={k.prefix} onceKey={k.key} />
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">{k.note}</p>
                </div>
                <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-control', k.tone)}>
                  <Icon className="h-4.5 w-4.5" />
                </span>
              </div>
            </SpotlightPanel>
          );
        })}
      </section>

      {/* 3. Approval Inbox + Celebrations / Department Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-8 panel-surface overflow-hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-line px-5 py-4">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display text-lg font-bold text-ink">Approval inbox</h2>
              <Badge tone={totalInbox > 0 ? 'apricot' : 'success'} dot>{totalInbox} open</Badge>
            </div>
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
                    'inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors',
                    inboxFilter === f.id ? 'bg-plum text-white dark:bg-orchid' : 'text-ink-secondary hover:bg-surface-muted'
                  )}
                >
                  {f.label} <span className="tabular-nums opacity-75">{f.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-line overflow-hidden">
            <AnimatePresence initial={false}>
              {inboxItems.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6">
                  <EmptyState icon={<CheckCircle2 className="h-5 w-5" />} title="Inbox zero" description="Every request here has been handled. Tap Undo in the toast bar to revert if needed." />
                </motion.div>
              ) : (
                inboxItems.slice(0, 6).map((item) => {
                  const emp = getEmployee(item.employeeId);
                  return (
                    <motion.div
                      key={item.key}
                      layout
                      initial={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 48, height: 0, paddingTop: 0, paddingBottom: 0 }}
                      transition={{ duration: 0.22 }}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-3.5 hover:bg-surface-muted/45 transition-colors overflow-hidden"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <Avatar firstName={emp?.firstName ?? 'P'} lastName={emp?.lastName ?? 'H'} color={emp?.avatarColor} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-ink">{emp ? `${emp.firstName} ${emp.lastName}` : 'Member'}</span>
                            <Badge tone={item.tone}>{kindIcon(item.kind)} {item.pill}</Badge>
                          </div>
                          <p className="text-sm text-ink truncate mt-0.5">{item.title}</p>
                          <p className="text-xs text-ink-muted truncate">{item.meta}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {item.onDecline && (
                          <Button size="sm" variant="secondary" onClick={item.onDecline}>
                            <X className="h-3.5 w-3.5 text-urgent" /> Decline
                          </Button>
                        )}
                        <Button size="sm" variant="primary" onClick={item.onApprove}>
                          <Check className="h-3.5 w-3.5" /> {item.approveLabel}
                        </Button>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </section>

        <aside className="lg:col-span-4 space-y-5">
          {/* Celebrations */}
          <SpotlightPanel className="panel-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink">Celebrations today</h2>
              <span className="flex h-8 w-8 items-center justify-center rounded-control bg-apricot-soft text-apricot-ink">
                <Cake className="h-4 w-4" />
              </span>
            </div>
            <div className="space-y-3">
              {celebrations.map((emp) => (
                <div key={emp.id} className="flex items-center gap-3 rounded-control bg-surface-muted/55 px-3 py-2.5">
                  <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{emp.firstName} {emp.lastName}</p>
                    <p className="truncate text-xs text-ink-secondary">{emp.birthdayToday ? 'Birthday today' : '5-year work anniversary'}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="orchid" size="sm" className="w-full" onClick={() => triggerCelebration('Sent wishes to Elena and Amara')}>
              <Sparkles className="h-3.5 w-3.5" /> Celebrate with team
            </Button>
          </SpotlightPanel>

          {/* Department Split */}
          <section className="panel-surface p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-ink">Departments</h2>
              <span className="text-xs text-ink-muted tabular-nums">{activeEmployees.length} total</span>
            </div>
            <div className="space-y-2.5">
              {departments.map((d) => {
                const count = activeEmployees.filter((e) => e.department === d.id).length;
                const pct = Math.round((count / Math.max(1, activeEmployees.length)) * 100);
                return (
                  <div key={d.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{d.name}</span>
                      <span className="tabular-nums text-ink-secondary">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: d.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      {/* 4. Trend Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 panel-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Hiring & headcount trend</h2>
              <p className="text-xs text-ink-muted">Steady growth over the last 6 months</p>
            </div>
            <Badge tone="success">+17.6%</Badge>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HIRING_TREND_DATA} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="plumOrchidGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B65FCF" stopOpacity={0.34} />
                    <stop offset="100%" stopColor="#FF9A62" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis domain={[30, 44]} tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: 12 }} />
                <Area type="monotone" dataKey="headcount" stroke="#B65FCF" strokeWidth={2.5} fill="url(#plumOrchidGrad)" name="Headcount" />
                <Area type="monotone" dataKey="hires" stroke="#FF9A62" strokeWidth={2} fill="transparent" name="New hires" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-6 panel-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Weekly attendance</h2>
              <p className="text-xs text-ink-muted">Present, late, and approved leave</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-ink-secondary">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-mint" /> Present</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-apricot" /> Late</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-orchid" /> Leave</span>
            </div>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_ATTENDANCE_DATA} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barCategoryGap="28%">
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--text-primary)', fontSize: 12 }} />
                <Bar dataKey="present" stackId="a" fill="#35B58A" name="Present" />
                <Bar dataKey="late" stackId="a" fill="#FF9A62" name="Late" />
                <Bar dataKey="leave" stackId="a" fill="#B65FCF" radius={[6, 6, 0, 0]} name="On leave" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
