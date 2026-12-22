import React, { useState } from 'react';
import { LifeBuoy, Plus, Send } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Ticket } from '../../types';
import { Badge, Button, Card, EmptyState, Input, Modal, SectionHeader, Select, Textarea } from '../../components/ui/Primitives';
import { formatRelativeTime } from '../../utils/helpers';

export const MyTicketsPage: React.FC = () => {
  const { currentUser, tickets, employees, createTicket, replyToTicket } = useAppStore();
  const [open, setOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    subject: '',
    category: 'Payroll' as Ticket['category'],
    priority: 'medium' as Ticket['priority'],
    description: '',
  });

  const myTickets = tickets.filter((t) => t.employeeId === currentUser.id);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) return;
    createTicket(form);
    setOpen(false);
    setForm({ subject: '', category: 'Payroll', priority: 'medium', description: '' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="HR Helpdesk"
        subtitle="Raise private questions about payroll, benefits, IT hardware, or policies."
        action={
          <Button variant="primary" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Raise Ticket
          </Button>
        }
      />

      {myTickets.length === 0 ? (
        <EmptyState icon={<LifeBuoy className="h-5 w-5" />} title="No open tickets" description="Need help from People Ops or IT? Open a ticket anytime." />
      ) : (
        <div className="space-y-4">
          {myTickets.map((t) => (
            <Card key={t.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-ink-muted">#{t.id}</span>
                  <h4 className="font-display text-sm font-bold text-ink">{t.subject}</h4>
                  <Badge tone="brand">{t.category}</Badge>
                  <Badge tone={t.status === 'resolved' || t.status === 'closed' ? 'success' : 'warning'} dot>{t.status.replace('_', ' ')}</Badge>
                </div>
                <span className="text-[11px] text-ink-muted">{formatRelativeTime(t.updatedAt)}</span>
              </div>
              <p className="text-xs text-ink-secondary">{t.description}</p>
              {t.responses.length > 0 && (
                <div className="space-y-2 rounded-control bg-surface-muted/60 p-3">
                  {t.responses.map((r) => {
                    const s = employees.find((e) => e.id === r.senderId);
                    return (
                      <div key={r.id} className="text-xs">
                        <span className="font-bold text-ink">{s?.firstName ?? 'Support'}:</span>{' '}
                        <span className="text-ink-secondary">{r.message}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  value={drafts[t.id] ?? ''}
                  onChange={(e) => setDrafts({ ...drafts, [t.id]: e.target.value })}
                  placeholder="Add a follow-up note..."
                  className="flex-1 rounded-control border border-line bg-surface px-3 py-1.5 text-xs focus:border-evergreen focus:outline-none"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    const msg = (drafts[t.id] ?? '').trim();
                    if (!msg) return;
                    replyToTicket(t.id, msg);
                    setDrafts({ ...drafts, [t.id]: '' });
                  }}
                >
                  <Send className="h-3.5 w-3.5" /> Reply
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Raise HR Ticket" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Question about benefits enrollment" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Ticket['category'] })}>
              <option value="Payroll">Payroll</option>
              <option value="IT Support">IT Support</option>
              <option value="Leave & Policy">Leave & Policy</option>
              <option value="Benefits">Benefits</option>
              <option value="Facilities">Facilities</option>
              <option value="Other">Other</option>
            </Select>
            <Select label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Ticket['priority'] })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>
          <Textarea label="Description" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Submit Ticket</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
