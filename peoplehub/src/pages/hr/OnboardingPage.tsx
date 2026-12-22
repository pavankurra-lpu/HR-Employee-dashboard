import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2, UserMinus, UserPlus } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { ChecklistTask } from '../../types';
import { Avatar, Badge, Button, Card, Input, Modal, ProgressBar, SectionHeader, Select, Tabs } from '../../components/ui/Primitives';
import { TODAY, formatDate } from '../../utils/helpers';

export const OnboardingPage: React.FC = () => {
  const { checklistTasks, employees, toggleChecklistTask, addChecklistTask, deleteChecklistTask } = useAppStore();
  const [flow, setFlow] = useState<'onboarding' | 'offboarding'>('onboarding');
  const [modalOpen, setModalOpen] = useState(false);

  const flowEmployees = useMemo(
    () => employees.filter((e) => e.status === flow),
    [employees, flow]
  );

  const [form, setForm] = useState({
    employeeId: flowEmployees[0]?.id ?? 'emp-16',
    title: '',
    category: 'IT & Assets' as ChecklistTask['category'],
    owner: 'Maya Patel',
    dueDate: TODAY,
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addChecklistTask({ ...form, flow });
    setModalOpen(false);
    setForm({ ...form, title: '' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Onboarding & Offboarding"
        subtitle="Track task checklists, document collection, access provisioning, and asset handovers."
        action={
          <Button
            variant="gradient"
            onClick={() => {
              setForm((f) => ({ ...f, employeeId: flowEmployees[0]?.id ?? employees[0].id }));
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Checklist Task
          </Button>
        }
      />

      <Tabs
        tabs={[
          { id: 'onboarding', label: 'Onboarding', count: employees.filter((e) => e.status === 'onboarding').length, icon: <UserPlus className="h-3.5 w-3.5" /> },
          { id: 'offboarding', label: 'Offboarding', count: employees.filter((e) => e.status === 'offboarding').length, icon: <UserMinus className="h-3.5 w-3.5" /> },
        ]}
        active={flow}
        onChange={(v) => setFlow(v as 'onboarding' | 'offboarding')}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {flowEmployees.map((emp) => {
          const tasks = checklistTasks.filter((t) => t.employeeId === emp.id && t.flow === flow);
          const done = tasks.filter((t) => t.completed).length;
          const pct = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

          return (
            <Card key={emp.id} className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="md" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-ink">{emp.firstName} {emp.lastName}</h3>
                    <p className="text-xs text-ink-secondary">{emp.roleTitle} · {emp.location}</p>
                  </div>
                </div>
                <Badge tone={pct === 100 ? 'success' : flow === 'onboarding' ? 'brand' : 'warning'}>{pct}% done</Badge>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-ink-muted mb-1.5">
                  <span>{done} of {tasks.length} tasks completed</span>
                  <span>Joined {formatDate(emp.joinDate, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <ProgressBar value={pct} color={flow === 'onboarding' ? 'accent-gradient' : 'bg-amber-500'} />
              </div>

              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 rounded-xl border border-line bg-surface-muted/40 px-3 py-2.5 group"
                  >
                    <button onClick={() => toggleChecklistTask(task.id)} className="shrink-0">
                      {task.completed ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                      ) : (
                        <Circle className="h-4.5 w-4.5 text-ink-muted hover:text-brand-600" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold truncate ${task.completed ? 'line-through text-ink-muted' : 'text-ink'}`}>
                        {task.title}
                      </p>
                      <p className="text-[10px] text-ink-muted">{task.category} · Owner: {task.owner} · Due {formatDate(task.dueDate, { month: 'short', day: 'numeric' })}</p>
                    </div>
                    <button
                      onClick={() => deleteChecklistTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 rounded-lg p-1 text-ink-muted hover:text-rose-500 transition-opacity"
                      title="Delete task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-line flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted mr-1">Assets:</span>
                {emp.assets.map((a) => <Badge key={a} tone="neutral">{a}</Badge>)}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`Add ${flow === 'onboarding' ? 'Onboarding' : 'Offboarding'} Task`} size="sm">
        <form onSubmit={handleAdd} className="space-y-4">
          <Select label="Employee" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
            {flowEmployees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
          </Select>
          <Input label="Task Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Collect signed NDA & laptop receipt" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ChecklistTask['category'] })}>
              <option value="Documents">Documents</option>
              <option value="IT & Assets">IT & Assets</option>
              <option value="Access">Access</option>
              <option value="Orientation">Orientation</option>
              <option value="Handover">Handover</option>
            </Select>
            <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </div>
          <Input label="Owner" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Add Task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
