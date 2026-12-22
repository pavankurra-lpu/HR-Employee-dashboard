import React, { useState } from 'react';
import {
  Download,
  FileText,
  LifeBuoy,
  Megaphone,
  Plus,
  RotateCcw,
  Send,
  Settings,
  Shield,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Announcement, Ticket } from '../../types';
import { Badge, Button, Card, Input, Modal, SectionHeader, Select, Tabs, Textarea, Toggle } from '../../components/ui/Primitives';
import { exportToCsv, formatDate, formatRelativeTime } from '../../utils/helpers';

export const OperationsPage: React.FC = () => {
  const {
    tickets,
    employees,
    announcements,
    policies,
    leaveRequests,
    attendance,
    settings,
    replyToTicket,
    updateTicketStatus,
    addAnnouncement,
    deleteAnnouncement,
    updateSettings,
    togglePermission,
    resetDemoData,
    pushToast,
  } = useAppStore();

  const [tab, setTab] = useState('helpdesk');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [annModal, setAnnModal] = useState(false);
  const [annForm, setAnnForm] = useState({ title: '', body: '', category: 'Company' as Announcement['category'], pinned: false });

  const handlePublishAnn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.body.trim()) return;
    addAnnouncement(annForm);
    setAnnModal(false);
    setAnnForm({ title: '', body: '', category: 'Company', pinned: false });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Operations, Reports & Settings"
        subtitle="Helpdesk tickets, company announcements, policies, CSV reports, and role permissions."
        action={
          tab === 'announcements' ? (
            <Button variant="gradient" onClick={() => setAnnModal(true)}>
              <Plus className="h-4 w-4" /> New Announcement
            </Button>
          ) : undefined
        }
      />

      <Tabs
        tabs={[
          { id: 'helpdesk', label: 'Helpdesk', count: tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length, icon: <LifeBuoy className="h-3.5 w-3.5" /> },
          { id: 'announcements', label: 'Announcements', count: announcements.length, icon: <Megaphone className="h-3.5 w-3.5" /> },
          { id: 'policies', label: 'Policies', count: policies.length, icon: <FileText className="h-3.5 w-3.5" /> },
          { id: 'reports', label: 'Reports (CSV)', icon: <Download className="h-3.5 w-3.5" /> },
          { id: 'settings', label: 'Settings & RBAC', icon: <Settings className="h-3.5 w-3.5" /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'helpdesk' && (
        <div className="space-y-4">
          {tickets.map((t) => {
            const requester = employees.find((e) => e.id === t.employeeId);
            return (
              <Card key={t.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-ink-muted">#{t.id}</span>
                    <h4 className="font-display text-sm font-bold text-ink">{t.subject}</h4>
                    <Badge tone={t.priority === 'high' || t.priority === 'urgent' ? 'danger' : 'warning'}>{t.priority}</Badge>
                    <Badge tone={t.status === 'resolved' || t.status === 'closed' ? 'success' : 'brand'}>{t.status.replace('_', ' ')}</Badge>
                  </div>
                  <select
                    value={t.status}
                    onChange={(e) => updateTicketStatus(t.id, e.target.value as Ticket['status'])}
                    className="rounded-lg border border-line bg-surface-muted px-2.5 py-1 text-xs font-semibold"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <p className="text-xs text-ink-secondary">{t.description}</p>
                <p className="text-[11px] text-ink-muted">From {requester ? `${requester.firstName} ${requester.lastName}` : 'Employee'} · {t.category} · {formatRelativeTime(t.createdAt)}</p>
                {t.responses.length > 0 && (
                  <div className="space-y-2 rounded-xl bg-surface-muted/50 p-3">
                    {t.responses.map((r) => {
                      const s = employees.find((e) => e.id === r.senderId);
                      return (
                        <div key={r.id} className="text-xs">
                          <span className="font-bold text-ink">{s?.firstName ?? 'HR'}:</span>{' '}
                          <span className="text-ink-secondary">{r.message}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    value={replyDrafts[t.id] ?? ''}
                    onChange={(e) => setReplyDrafts({ ...replyDrafts, [t.id]: e.target.value })}
                    placeholder="Write an HR response..."
                    className="flex-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      const msg = (replyDrafts[t.id] ?? '').trim();
                      if (!msg) return;
                      replyToTicket(t.id, msg);
                      setReplyDrafts({ ...replyDrafts, [t.id]: '' });
                    }}
                  >
                    <Send className="h-3.5 w-3.5" /> Reply
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'announcements' && (
        <div className="space-y-4">
          {announcements.map((a) => (
            <Card key={a.id} className="p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone="brand">{a.category}</Badge>
                  {a.pinned && <Badge tone="warning">Pinned</Badge>}
                  <span className="text-[11px] text-ink-muted">{formatDate(a.createdAt)}</span>
                </div>
                <Button size="icon" variant="ghost" onClick={() => deleteAnnouncement(a.id)} title="Delete">
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </div>
              <h4 className="font-display text-base font-bold text-ink">{a.title}</h4>
              <p className="text-sm text-ink-secondary">{a.body}</p>
              <p className="text-[11px] text-ink-muted pt-1">Acknowledged by {a.acknowledgedBy.length} team member(s)</p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'policies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map((p) => (
            <Card key={p.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge tone="cyan">{p.category}</Badge>
                <span className="text-[11px] text-ink-muted">{p.version} · {p.readTime}</span>
              </div>
              <h4 className="font-display text-base font-bold text-ink">{p.title}</h4>
              <p className="text-xs text-ink-secondary">{p.summary}</p>
              <div className="space-y-2 border-t border-line pt-3">
                {p.sections.map((sec) => (
                  <div key={sec.heading}>
                    <div className="text-xs font-bold text-ink">{sec.heading}</div>
                    <p className="text-xs text-ink-secondary mt-0.5">{sec.content}</p>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Employee Roster',
              desc: 'Full directory with departments, roles, work mode, status, and compensation.',
              count: `${employees.length} rows`,
              action: () => {
                exportToCsv('peoplehub_roster.csv', ['Code', 'Name', 'Department', 'Title', 'Status', 'Base'], employees.map((e) => [e.code, `${e.firstName} ${e.lastName}`, e.department, e.roleTitle, e.status, e.salary.baseAnnual]));
                pushToast({ title: 'Roster CSV downloaded', variant: 'success' });
              },
            },
            {
              title: 'Leave Requests Ledger',
              desc: 'All pending, approved, and declined leave requests with HR comments.',
              count: `${leaveRequests.length} rows`,
              action: () => {
                exportToCsv('peoplehub_leaves.csv', ['ID', 'EmployeeID', 'Type', 'Start', 'End', 'Days', 'Status'], leaveRequests.map((l) => [l.id, l.employeeId, l.type, l.startDate, l.endDate, l.days, l.status]));
                pushToast({ title: 'Leave CSV downloaded', variant: 'success' });
              },
            },
            {
              title: 'Attendance Log Export',
              desc: 'Daily clock-in, clock-out, status, and total hours worked across the team.',
              count: `${attendance.length} rows`,
              action: () => {
                exportToCsv('peoplehub_attendance.csv', ['Date', 'EmployeeID', 'ClockIn', 'ClockOut', 'Hours', 'Status'], attendance.map((a) => [a.date, a.employeeId, a.clockIn, a.clockOut, a.hoursWorked, a.status]));
                pushToast({ title: 'Attendance CSV downloaded', variant: 'success' });
              },
            },
          ].map((r) => (
            <Card key={r.title} className="p-5 flex flex-col justify-between space-y-4">
              <div>
                <Badge tone="brand">{r.count}</Badge>
                <h4 className="mt-3 font-display text-base font-bold text-ink">{r.title}</h4>
                <p className="mt-1 text-xs text-ink-secondary">{r.desc}</p>
              </div>
              <Button variant="secondary" onClick={r.action}>
                <Download className="h-4 w-4" /> Export CSV
              </Button>
            </Card>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-ink">Workspace Preferences</h3>
              <Button size="sm" variant="secondary" onClick={resetDemoData}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Company Name" value={settings.companyName} onChange={(e) => updateSettings({ companyName: e.target.value })} />
              <Input label="Timezone" value={settings.timezone} onChange={(e) => updateSettings({ timezone: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Toggle checked={settings.requireExpenseReceipts} onChange={(v) => updateSettings({ requireExpenseReceipts: v })} label="Require receipts for expenses over $25" />
              <Toggle checked={settings.emailDigestEnabled} onChange={(v) => updateSettings({ emailDigestEnabled: v })} label="Weekly HR analytics digest" />
              <Toggle checked={settings.ssoEnabled} onChange={(v) => updateSettings({ ssoEnabled: v })} label="Enforce SSO & hardware MFA" />
              <Toggle checked={settings.autoApproveShortLeave} onChange={(v) => updateSettings({ autoApproveShortLeave: v })} label="Auto-approve 1-day sick leave" />
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line px-5 py-4">
              <Shield className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <h3 className="font-display text-sm font-bold text-ink">Role Permissions Matrix</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line bg-surface-muted/50 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3">Module</th>
                    <th className="px-4 py-3 text-center">HR Admin (View / Edit / Approve)</th>
                    <th className="px-4 py-3 text-center">Employee (View / Create / Edit)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {settings.permissions.map((perm) => (
                    <tr key={perm.module}>
                      <td className="px-5 py-3 text-xs font-bold text-ink">{perm.module}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          {(['view', 'edit', 'approve'] as const).map((k) => (
                            <button
                              key={k}
                              onClick={() => togglePermission(perm.module, 'hrAdmin', k)}
                              className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase border transition-colors ${
                                perm.hrAdmin[k] ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'border-line text-ink-muted'
                              }`}
                            >
                              {k}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          {(['view', 'create', 'edit'] as const).map((k) => (
                            <button
                              key={k}
                              onClick={() => togglePermission(perm.module, 'employee', k)}
                              className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase border transition-colors ${
                                perm.employee[k] ? 'border-brand-300 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'border-line text-ink-muted'
                              }`}
                            >
                              {k}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <Modal open={annModal} onClose={() => setAnnModal(false)} title="Publish Announcement" size="md">
        <form onSubmit={handlePublishAnn} className="space-y-4">
          <Input label="Title" value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} placeholder="Q1 All-Hands Meeting" />
          <Select label="Category" value={annForm.category} onChange={(e) => setAnnForm({ ...annForm, category: e.target.value as Announcement['category'] })}>
            <option value="Company">Company</option>
            <option value="Policy">Policy</option>
            <option value="Event">Event</option>
            <option value="Celebration">Celebration</option>
            <option value="IT">IT</option>
          </Select>
          <Textarea label="Message" rows={4} value={annForm.body} onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })} />
          <Toggle checked={annForm.pinned} onChange={(v) => setAnnForm({ ...annForm, pinned: v })} label="Pin announcement to top" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setAnnModal(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Publish</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
