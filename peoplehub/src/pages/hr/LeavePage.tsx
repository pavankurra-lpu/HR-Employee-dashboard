import React, { useMemo, useState } from 'react';
import { Calendar, Check, ClipboardCheck, Users, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { LeaveRequest } from '../../types';
import { Avatar, Badge, Button, Card, EmptyState, Modal, ProgressBar, SectionHeader, Tabs, Textarea } from '../../components/ui/Primitives';
import { formatDate } from '../../utils/helpers';

export const LeavePage: React.FC = () => {
  const { leaveRequests, employees, departments, reviewLeaveRequest } = useAppStore();
  const [tab, setTab] = useState('requests');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [reviewing, setReviewing] = useState<{ req: LeaveRequest; decision: 'approved' | 'rejected' } | null>(null);
  const [comment, setComment] = useState('');

  const filtered = useMemo(
    () => leaveRequests.filter((l) => (filter === 'all' ? true : l.status === filter)),
    [leaveRequests, filter]
  );

  const pendingCount = leaveRequests.filter((l) => l.status === 'pending').length;
  const approvedLeaves = leaveRequests.filter((l) => l.status === 'approved');

  const statusTone = (s: string) => (s === 'approved' ? 'success' : s === 'rejected' ? 'danger' : 'warning');

  const openDecision = (req: LeaveRequest, decision: 'approved' | 'rejected') => {
    setReviewing({ req, decision });
    setComment(decision === 'approved' ? 'Approved — enjoy your time off!' : '');
  };

  const confirmDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewing) return;
    reviewLeaveRequest(reviewing.req.id, reviewing.decision, comment.trim());
    setReviewing(null);
    setComment('');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Leave Management"
        subtitle="Approve or decline requests with comments, inspect balances, and view the team calendar."
        badge={pendingCount > 0 ? <Badge tone="warning" dot>{pendingCount} awaiting action</Badge> : undefined}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          tabs={[
            { id: 'requests', label: 'Requests', count: leaveRequests.length, icon: <ClipboardCheck className="h-3.5 w-3.5" /> },
            { id: 'balances', label: 'Leave Balances', icon: <Users className="h-3.5 w-3.5" /> },
            { id: 'calendar', label: 'Team Calendar', icon: <Calendar className="h-3.5 w-3.5" /> },
          ]}
          active={tab}
          onChange={setTab}
        />
        {tab === 'requests' && (
          <div className="flex gap-1.5 flex-wrap">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  filter === s ? 'bg-brand-600 text-white' : 'bg-surface border border-line text-ink-secondary hover:bg-surface-muted'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'requests' && (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <EmptyState icon={<ClipboardCheck className="h-5 w-5" />} title="No leave requests" description="No requests match the selected filter." />
          ) : (
            filtered.map((req) => {
              const emp = employees.find((e) => e.id === req.employeeId);
              const dept = departments.find((d) => d.id === emp?.department);
              if (!emp) return null;
              return (
                <Card key={req.id} className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-sm font-bold text-ink">{emp.firstName} {emp.lastName}</span>
                        <Badge tone="neutral">{dept?.name}</Badge>
                        <Badge tone="brand" className="capitalize">{req.type} · {req.days}d</Badge>
                        <Badge tone={statusTone(req.status)} dot>{req.status}</Badge>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-ink-secondary">
                        {formatDate(req.startDate)} → {formatDate(req.endDate)}
                      </p>
                      <p className="mt-1 text-xs text-ink-secondary">{req.reason}</p>
                      {req.comment && (
                        <p className="mt-2 rounded-xl bg-surface-muted/70 px-3 py-1.5 text-[11px] text-ink-secondary italic">
                          HR note: “{req.comment}”
                        </p>
                      )}
                    </div>
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button size="sm" variant="secondary" onClick={() => openDecision(req, 'rejected')}>
                        <X className="h-3.5 w-3.5 text-rose-500" /> Reject
                      </Button>
                      <Button size="sm" variant="primary" onClick={() => openDecision(req, 'approved')}>
                        <Check className="h-3.5 w-3.5" /> Approve
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'balances' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-surface-muted/50 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Annual Remaining</th>
                  <th className="px-4 py-3">Sick Remaining</th>
                  <th className="px-4 py-3">Casual Remaining</th>
                  <th className="px-4 py-3">Parental Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {employees.slice(0, 20).map((emp) => {
                  const annLeft = emp.leaveBalance.annual.total - emp.leaveBalance.annual.used;
                  return (
                    <tr key={emp.id} className="hover:bg-surface-muted/35">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                          <div>
                            <div className="text-xs font-bold text-ink">{emp.firstName} {emp.lastName}</div>
                            <div className="text-[11px] text-ink-muted">{emp.roleTitle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 w-48">
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="font-semibold text-ink">{annLeft}d left</span>
                          <span className="text-ink-muted">/ {emp.leaveBalance.annual.total}</span>
                        </div>
                        <ProgressBar value={(annLeft / emp.leaveBalance.annual.total) * 100} height="h-1.5" />
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-ink">{emp.leaveBalance.sick.total - emp.leaveBalance.sick.used} / {emp.leaveBalance.sick.total}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-ink">{emp.leaveBalance.casual.total - emp.leaveBalance.casual.used} / {emp.leaveBalance.casual.total}</td>
                      <td className="px-4 py-3 text-xs text-ink-secondary">{emp.leaveBalance.parental.used} days</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'calendar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {approvedLeaves.map((req) => {
            const emp = employees.find((e) => e.id === req.employeeId);
            if (!emp) return null;
            return (
              <Card key={req.id} className="p-4 flex items-center gap-3.5">
                <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-ink">{emp.firstName} {emp.lastName}</div>
                  <div className="text-xs text-ink-secondary mt-0.5">{formatDate(req.startDate, { month: 'short', day: 'numeric' })} – {formatDate(req.endDate, { month: 'short', day: 'numeric' })}</div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <Badge tone="cyan" className="capitalize">{req.type}</Badge>
                    <Badge tone="neutral">{req.days} days</Badge>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title={reviewing?.decision === 'approved' ? 'Approve Leave Request' : 'Decline Leave Request'}
        subtitle="Add an optional comment — the employee will receive this notification immediately."
        size="sm"
      >
        <form onSubmit={confirmDecision} className="space-y-4">
          <Textarea
            label="Comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share context or handover instructions..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setReviewing(null)}>Cancel</Button>
            <Button type="submit" variant={reviewing?.decision === 'approved' ? 'primary' : 'danger'}>
              {reviewing?.decision === 'approved' ? 'Confirm Approval' : 'Confirm Decline'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
