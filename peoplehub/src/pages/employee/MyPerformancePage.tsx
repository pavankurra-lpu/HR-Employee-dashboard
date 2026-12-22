import React, { useState } from 'react';
import { Award, MessageSquarePlus, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { FeedbackItem, Goal } from '../../types';
import { Badge, Button, Card, Input, Modal, ProgressBar, SectionHeader, Select, Tabs, Textarea } from '../../components/ui/Primitives';
import { TODAY, formatDate } from '../../utils/helpers';

export const MyPerformancePage: React.FC = () => {
  const { currentUser, goals, feedback, employees, addGoal, updateGoalProgress, deleteGoal, addFeedback } = useAppStore();
  const [tab, setTab] = useState('goals');
  const [goalModal, setGoalModal] = useState(false);
  const [fbModal, setFbModal] = useState(false);

  const [goalForm, setGoalForm] = useState({
    title: '',
    description: '',
    cycle: 'H2 2026',
    category: 'Delivery' as Goal['category'],
    dueDate: TODAY,
  });

  const [fbForm, setFbForm] = useState({
    toId: 'emp-24',
    type: 'praise' as FeedbackItem['type'],
    message: '',
    isPublic: true,
  });

  const myGoals = goals.filter((g) => g.employeeId === currentUser.id);
  const myFeedback = feedback.filter((f) => f.toId === currentUser.id || f.fromId === currentUser.id || f.isPublic);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Goals & Feedback"
        subtitle="Track your OKR progress and exchange thoughtful praise or coaching"
        action={
          <>
            <Button variant="secondary" onClick={() => setFbModal(true)}>
              <MessageSquarePlus className="h-4 w-4" /> Give Feedback
            </Button>
            <Button variant="primary" onClick={() => setGoalModal(true)}>
              <Plus className="h-4 w-4" /> New Goal
            </Button>
          </>
        }
      />

      <Tabs
        tabs={[
          { id: 'goals', label: 'My Goals', count: myGoals.length, icon: <Award className="h-3.5 w-3.5" /> },
          { id: 'feedback', label: 'Feedback', count: myFeedback.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'goals' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myGoals.map((g) => (
            <Card key={g.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge tone={g.status === 'completed' ? 'success' : g.status === 'at_risk' ? 'danger' : 'brand'}>{g.category}</Badge>
                  <h4 className="mt-2 font-display text-sm font-bold text-ink">{g.title}</h4>
                  <p className="mt-1 text-xs text-ink-secondary">{g.description}</p>
                </div>
                <button onClick={() => deleteGoal(g.id)} className="rounded-control p-1.5 text-ink-muted hover:text-danger-text">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <ProgressBar value={g.progress} />
              <div className="flex items-center justify-between gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={g.progress}
                  onChange={(e) => updateGoalProgress(g.id, Number(e.target.value))}
                  className="flex-1 accent-evergreen"
                />
                <span className="font-display text-sm font-bold text-ink tabular-nums w-10 text-right">{g.progress}%</span>
              </div>
              <div className="text-[11px] text-ink-muted">Due {formatDate(g.dueDate)}</div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myFeedback.map((f) => {
            const from = employees.find((e) => e.id === f.fromId);
            const to = employees.find((e) => e.id === f.toId);
            return (
              <Card key={f.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink">{from?.firstName} → {to?.firstName}</span>
                  <Badge tone={f.type === 'praise' ? 'success' : 'brand'}>{f.type}</Badge>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">“{f.message}”</p>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={goalModal} onClose={() => setGoalModal(false)} title="Create Personal Goal" size="md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!goalForm.title.trim()) return;
            addGoal({ ...goalForm, employeeId: currentUser.id, progress: 0, status: 'on_track' });
            setGoalModal(false);
            setGoalForm({ ...goalForm, title: '', description: '' });
          }}
          className="space-y-4"
        >
          <Input label="Goal title" value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={goalForm.category} onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value as Goal['category'] })}>
              <option value="Delivery">Delivery</option>
              <option value="Growth">Growth</option>
              <option value="Leadership">Leadership</option>
              <option value="Quality">Quality</option>
            </Select>
            <Input label="Due date" type="date" value={goalForm.dueDate} onChange={(e) => setGoalForm({ ...goalForm, dueDate: e.target.value })} />
          </div>
          <Textarea label="Description" rows={3} value={goalForm.description} onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setGoalModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Add Goal</Button>
          </div>
        </form>
      </Modal>

      <Modal open={fbModal} onClose={() => setFbModal(false)} title="Give Teammate Feedback" size="md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!fbForm.message.trim()) return;
            addFeedback(fbForm);
            setFbModal(false);
            setFbForm({ ...fbForm, message: '' });
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <Select label="Recipient" value={fbForm.toId} onChange={(e) => setFbForm({ ...fbForm, toId: e.target.value })}>
              {employees.filter((e) => e.id !== currentUser.id).slice(0, 20).map((e) => (
                <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
              ))}
            </Select>
            <Select label="Type" value={fbForm.type} onChange={(e) => setFbForm({ ...fbForm, type: e.target.value as FeedbackItem['type'] })}>
              <option value="praise">Praise</option>
              <option value="coaching">Coaching</option>
              <option value="constructive">Constructive</option>
            </Select>
          </div>
          <Textarea label="Message" rows={4} value={fbForm.message} onChange={(e) => setFbForm({ ...fbForm, message: e.target.value })} placeholder="Share specific impact or gratitude..." />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setFbModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Send Feedback</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
