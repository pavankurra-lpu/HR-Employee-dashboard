import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
  Sparkles,
  TrendingDown,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { HIRING_TREND_DATA, WEEKLY_ATTENDANCE_DATA } from '../../data/seed';
import { Avatar, Badge, Button, Card, CountUp, SectionHeader } from '../../components/ui/Primitives';
import { TODAY, cn, formatCurrency, formatDate, formatRelativeTime } from '../../utils/helpers';

export const OverviewPage: React.FC = () => {
  const {
    employees,
    departments,
    attendance,
    leaveRequests,
    expenses,
    jobs,
    payrollRuns,
    activities,
    getEmployee,
    reviewLeaveRequest,
    reviewExpense,
    setActiveRoute,
    triggerCelebration,
  } = useAppStore();

  const activeEmployees = useMemo(() => employees.filter((e) => e.status !== 'inactive'), [employees]);
  const todayLogs = useMemo(() => attendance.filter((a) => a.date === TODAY), [attendance]);
  const presentToday = todayLogs.filter((a) => a.status === 'present' || a.status === 'late').length;
  const onLeaveCount = activeEmployees.filter((e) => e.status === 'on_leave').length;
  const openPositions = jobs.filter((j) => j.status === 'open').reduce((s, j) => s + j.openings, 0);
  const currentPayroll = payrollRuns[payrollRuns.length - 1];
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'pending');
  const pendingExpenses = expenses.filter((x) => x.status === 'pending');
  const celebrations = employees.filter((e) => e.birthdayToday || e.anniversaryToday);

  const deptSplit = useMemo(
    () =>
      departments.map((d) => ({
        name: d.name,
        value: activeEmployees.filter((e) => e.department === d.id).length,
        color: d.color,
      })),
    [departments, activeEmployees]
  );

  const kpis = [
    { label: 'Total Headcount', value: activeEmployees.length, icon: Users, trend: '+2 this month', tone: 'brand' as const, color: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300' },
    { label: 'Present Today', value: presentToday, suffix: ` / ${activeEmployees.length}`, icon: UserCheck, trend: `${Math.round((presentToday / Math.max(1, activeEmployees.length)) * 100)}% attendance`, tone: 'success' as const, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
    { label: 'On Leave', value: onLeaveCount, icon: CalendarOff, trend: `${pendingLeaves.length} pending`, tone: 'warning' as const, color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300' },
    { label: 'Open Positions', value: openPositions, icon: Briefcase, trend: `${jobs.filter((j) => j.status === 'open').length} active roles`, tone: 'cyan' as const, color: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-300' },
    { label: 'Annual Attrition', value: 4.2, decimals: 1, suffix: '%', icon: TrendingDown, trend: '-0.8% vs H1', tone: 'success' as const, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
    { label: 'Monthly Payroll', value: currentPayroll?.totalGross ?? 0, prefix: '$', icon: Wallet, trend: currentPayroll?.status === 'processed' ? 'Processed' : 'In review', tone: 'brand' as const, color: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Good evening, Maya"
        subtitle={`Here’s the live pulse across ${activeEmployees.length} people and ${departments.length} departments · ${formatDate(TODAY)}`}
        action={
          <>
            <Button variant="secondary" onClick={() => setActiveRoute('payroll')}>
              Review Payroll
            </Button>
            <Button variant="gradient" onClick={() => setActiveRoute('employees')}>
              <Users className="h-4 w-4" /> Manage Directory
            </Button>
          </>
        }
      />

      {/* Celebrations banner */}
      {celebrations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-brand-200/80 bg-surface mesh-hero grain-overlay p-4 sm:p-5 dark:border-brand-500/25"
        >
          <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl accent-gradient text-white shadow-glow">
                <Cake className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-ink">Today’s People Celebrations</h3>
                <p className="text-xs text-ink-secondary">
                  {celebrations
                    .map((e) =>
                      e.birthdayToday
                        ? `🎂 ${e.firstName} ${e.lastName}’s birthday`
                        : `🎉 ${e.firstName} ${e.lastName}’s 5-year anniversary`
                    )
                    .join('  ·  ')}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => triggerCelebration('Cheers to Elena & Amara! Wishes sent to #general 🎉')}
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              Send celebration
            </Button>
          </div>
        </motion.div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
        {kpis.map((k, idx) => {
          const Icon = k.icon;
          return (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.04 }}
            >
              <Card hover className="p-4 h-full">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-ink-secondary">{k.label}</span>
                  <div className={cn('flex h-8 w-8 items-center justify-center rounded-xl', k.color)}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="font-display text-2xl font-extrabold text-ink tracking-tight">
                  <CountUp value={k.value} prefix={k.prefix} suffix={k.suffix} decimals={k.decimals} />
                </div>
                <div className="mt-2">
                  <Badge tone={k.tone}>{k.trend}</Badge>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-sm font-bold text-ink">Hiring & Headcount Trend</h3>
              <p className="text-xs text-ink-muted">Net growth over the last 6 months</p>
            </div>
            <Badge tone="success">+17.6%</Badge>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HIRING_TREND_DATA} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="hcGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#767b90' }} axisLine={false} tickLine={false} />
                <YAxis domain={[30, 44]} tick={{ fontSize: 11, fill: '#767b90' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(148,163,184,0.2)',
                    background: 'var(--bg-surface)',
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="headcount" stroke="#4f46e5" strokeWidth={2.5} fill="url(#hcGrad)" name="Headcount" />
                <Area type="monotone" dataKey="hires" stroke="#06b6d4" strokeWidth={2} fill="transparent" name="New hires" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5">
          <div className="mb-4">
            <h3 className="font-display text-sm font-bold text-ink">Weekly Attendance</h3>
            <p className="text-xs text-ink-muted">Present, late & on-leave distribution</p>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_ATTENDANCE_DATA} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#767b90' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#767b90' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(148,163,184,0.2)',
                    background: 'var(--bg-surface)',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="present" stackId="a" fill="#4f46e5" radius={[0, 0, 0, 0]} name="Present" />
                <Bar dataKey="late" stackId="a" fill="#f59e0b" name="Late" />
                <Bar dataKey="leave" stackId="a" fill="#06b6d4" radius={[6, 6, 0, 0]} name="On Leave" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-3 p-5">
          <div className="mb-3">
            <h3 className="font-display text-sm font-bold text-ink">Department Split</h3>
            <p className="text-xs text-ink-muted">{activeEmployees.length} active team members</p>
          </div>
          <div className="h-[175px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={deptSplit} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3}>
                  {deptSplit.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(148,163,184,0.2)',
                    background: 'var(--bg-surface)',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {deptSplit.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 truncate text-ink-secondary">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="truncate">{d.name}</span>
                </span>
                <span className="font-bold text-ink tabular-nums">{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Row: Pending Approvals + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-sm font-bold text-ink">Pending Approvals</h3>
              <p className="text-xs text-ink-muted">
                {pendingLeaves.length} leave requests · {pendingExpenses.length} expense claims
              </p>
            </div>
            <button
              onClick={() => setActiveRoute('leave')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {pendingLeaves.slice(0, 3).map((req) => {
              const emp = getEmployee(req.employeeId);
              if (!emp) return null;
              return (
                <div
                  key={req.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-line bg-surface-muted/40 p-3.5"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-ink">{emp.firstName} {emp.lastName}</span>
                        <Badge tone="warning">{req.type} · {req.days}d</Badge>
                      </div>
                      <p className="text-xs text-ink-secondary truncate mt-0.5">
                        {formatDate(req.startDate, { month: 'short', day: 'numeric' })} – {formatDate(req.endDate, { month: 'short', day: 'numeric' })} · {req.reason}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => reviewLeaveRequest(req.id, 'rejected', 'Declined via Overview quick action.')}
                    >
                      <X className="h-3.5 w-3.5 text-rose-500" /> Decline
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => reviewLeaveRequest(req.id, 'approved', 'Approved via Overview quick action.')}
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                  </div>
                </div>
              );
            })}

            {pendingExpenses.slice(0, 2).map((exp) => {
              const emp = getEmployee(exp.employeeId);
              if (!emp) return null;
              return (
                <div
                  key={exp.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-line bg-surface-muted/40 p-3.5"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-ink">{emp.firstName} {emp.lastName}</span>
                        <Badge tone="brand">{exp.category} · {formatCurrency(exp.amount)}</Badge>
                      </div>
                      <p className="text-xs text-ink-secondary truncate mt-0.5">{exp.title}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button size="sm" variant="secondary" onClick={() => reviewExpense(exp.id, 'rejected', 'Please attach updated receipt.')}>
                      <X className="h-3.5 w-3.5 text-rose-500" /> Decline
                    </Button>
                    <Button size="sm" onClick={() => reviewExpense(exp.id, 'approved', 'Reimbursement approved.')}>
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                  </div>
                </div>
              );
            })}

            {pendingLeaves.length === 0 && pendingExpenses.length === 0 && (
              <div className="rounded-2xl border border-dashed border-line p-8 text-center text-xs text-ink-muted">
                All pending approvals are cleared 🎉
              </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-sm font-bold text-ink">Live Activity Feed</h3>
              <p className="text-xs text-ink-muted">Synced actions from both portals</p>
            </div>
            <Badge tone="cyan" dot>Live</Badge>
          </div>
          <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
            {activities.slice(0, 8).map((act) => {
              const actor = getEmployee(act.actorId);
              return (
                <div key={act.id} className="flex items-start gap-3">
                  <Avatar
                    firstName={actor?.firstName ?? 'P'}
                    lastName={actor?.lastName ?? 'H'}
                    color={actor?.avatarColor ?? '#4f46e5'}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-ink leading-relaxed">
                      <span className="font-semibold">{actor ? `${actor.firstName} ${actor.lastName}` : 'System'}</span>{' '}
                      <span className="text-ink-secondary">{act.action}</span>{' '}
                      <span className="font-semibold text-brand-700 dark:text-brand-300">{act.target}</span>
                    </p>
                    <p className="mt-0.5 text-[10px] text-ink-muted">{formatRelativeTime(act.createdAt)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};
