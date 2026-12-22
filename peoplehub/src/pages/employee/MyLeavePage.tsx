import React, { useState } from 'react';
import { CalendarOff, Plus } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { LeaveType } from '../../types';
import { Badge, Button, Card, EmptyState, Input, Modal, ProgressBar, SectionHeader, Select, Textarea } from '../../components/ui/Primitives';
import { daysBetween, formatDate } from '../../utils/helpers';

export const MyLeavePage: React.FC = () => {
  const { currentUser, leaveRequests, submitLeaveRequest } = useAppStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: 'annual' as LeaveType, startDate: '2027-01-12', endDate: '2027-01-14', reason: '' });
  const [error, setError] = useState('');

  const myRequests = leaveRequests.filter((l) => l.employeeId === currentUser.id);
  const daysPreview = daysBetween(form.startDate, form.endDate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (daysPreview <= 0) {
      setError('End date must be on or after start date.');
      return;
    }
    if (form.reason.trim().length < 5) {
      setError('Please add a brief reason for your leave request.');
      return;
    }
    submitLeaveRequest({ ...form, reason: form.reason.trim() });
    setOpen(false);
    setForm({ type: 'annual', startDate: '2027-01-12', endDate: '2027-01-14', reason: '' });
    setError('');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Leave"
        subtitle="Check your personal leave balances and track approval status in real time."
        action={
          <Button variant="gradient" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Apply for Leave
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {(
          [
            { key: 'annual', label: 'Annual Leave', color: 'bg-brand-600' },
            { key: 'sick', label: 'Sick Leave', color: 'bg-cyan-500' },
            { key: 'casual', label: 'Casual Leave', color: 'bg-violet-500' },
            { key: 'parental', label: 'Parental Leave', color: 'bg-emerald-500' },
          ] as const
        ).map((item) => {
          const b = currentUser.leaveBalance[item.key];
          const left = b.total - b.used;
          return (
            <Card key={item.key} className="p-4">
              <div className="text-xs font-medium text-ink-secondary">{item.label}</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-extrabold text-ink tabular-nums">{left}</span>
                <span className="text-xs text-ink-muted">/ {b.total} days left</span>
              </div>
              <ProgressBar value={(left / b.total) * 100} color={item.color} className="mt-3" height="h-1.5" />
            </Card>
          );
        })}
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-sm font-bold text-ink">My Request History</h3>
        {myRequests.length === 0 ? (
          <EmptyState
            icon={<CalendarOff className="h-5 w-5" />}
            title="No leave requests yet"
            description="When you apply for time off, HR’s decision and notes appear right here."
          />
        ) : (
          myRequests.map((req) => (
            <Card key={req.id} className="p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone="brand" className="capitalize">{req.type} · {req.days} day(s)</Badge>
                  <Badge tone={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'danger' : 'warning'} dot>
                    {req.status}
                  </Badge>
                </div>
                <span className="text-xs font-semibold text-ink-secondary">
                  {formatDate(req.startDate)} → {formatDate(req.endDate)}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-secondary">{req.reason}</p>
              {req.comment && (
                <p className="mt-2 rounded-xl bg-surface-muted/70 px-3 py-2 text-[11px] text-ink-secondary">
                  <span className="font-semibold text-ink">HR Comment:</span> {req.comment}
                </p>
              )}
            </Card>
          ))
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Apply for Leave" subtitle="Your request appears instantly in the HR Admin portal." size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Leave type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as LeaveType })}>
            <option value="annual">Annual Leave</option>
            <option value="sick">Sick Leave</option>
            <option value="casual">Casual Leave</option>
            <option value="parental">Parental Leave</option>
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input label="End date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          {daysPreview > 0 && (
            <div className="rounded-xl bg-brand-50 dark:bg-brand-500/15 px-3 py-2 text-xs font-semibold text-brand-700 dark:text-brand-300">
              Total duration: {daysPreview} day(s)
            </div>
          )}
          <Textarea
            label="Reason"
            rows={3}
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="Share a quick note about your time off..."
            error={error}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
