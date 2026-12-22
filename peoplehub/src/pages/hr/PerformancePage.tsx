import React, { useState } from 'react';
import { Award, MessageSquarePlus, Star, Target } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Avatar, Badge, Button, Card, Modal, ProgressBar, SectionHeader, Select, Tabs, Textarea } from '../../components/ui/Primitives';
import { formatDate } from '../../utils/helpers';

export const PerformancePage: React.FC = () => {
  const { reviewCycles, goals, reviews, feedback, employees, submitReview } = useAppStore();
  const [tab, setTab] = useState('goals');
  const [revModal, setRevModal] = useState(false);
  const [revForm, setRevForm] = useState({
    cycleId: reviewCycles[0]?.id ?? 'cyc-2026-h2',
    employeeId: 'emp-10',
    rating: 4.5,
    strengths: '',
    growthAreas: '',
  });

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revForm.strengths.trim()) return;
    submitReview(revForm);
    setRevModal(false);
    setRevForm({ ...revForm, strengths: '', growthAreas: '' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Performance"
        subtitle="Manage review cycles, company OKRs, ratings, and continuous peer feedback."
        action={
          <Button variant="gradient" onClick={() => setRevModal(true)}>
            <Star className="h-4 w-4" /> Log Review
          </Button>
        }
      />

      {/* Review Cycles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reviewCycles.map((cyc) => (
          <Card key={cyc.id} className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <Badge tone={cyc.status === 'active' ? 'brand' : cyc.status === 'completed' ? 'success' : 'neutral'} dot>{cyc.status}</Badge>
              <span className="text-[11px] text-ink-muted">Due {formatDate(cyc.dueDate, { month: 'short', day: 'numeric' })}</span>
            </div>
            <h4 className="font-display text-sm font-bold text-ink">{cyc.name}</h4>
            <p className="text-xs text-ink-secondary">{cyc.period}</p>
            <ProgressBar value={cyc.completionPct} />
            <div className="text-[11px] font-semibold text-ink-muted">{cyc.completionPct}% submitted</div>
          </Card>
        ))}
      </div>

      <Tabs
        tabs={[
          { id: 'goals', label: 'Company Goals', count: goals.length, icon: <Target className="h-3.5 w-3.5" /> },
          { id: 'reviews', label: 'Reviews & Ratings', count: reviews.length, icon: <Award className="h-3.5 w-3.5" /> },
          { id: 'feedback', label: 'Feedback Wall', count: feedback.length, icon: <MessageSquarePlus className="h-3.5 w-3.5" /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'goals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((g) => {
            const owner = employees.find((e) => e.id === g.employeeId);
            return (
              <Card key={g.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge tone={g.status === 'completed' ? 'success' : g.status === 'at_risk' ? 'danger' : 'brand'}>{g.status.replace('_', ' ')}</Badge>
                    <h4 className="mt-2 font-display text-sm font-bold text-ink">{g.title}</h4>
                    <p className="mt-1 text-xs text-ink-secondary">{g.description}</p>
                  </div>
                  <span className="font-display text-lg font-extrabold text-brand-600 dark:text-brand-400 tabular-nums">{g.progress}%</span>
                </div>
                <ProgressBar value={g.progress} />
                <div className="flex items-center justify-between text-[11px] text-ink-muted">
                  <span className="flex items-center gap-1.5">
                    {owner && <Avatar firstName={owner.firstName} lastName={owner.lastName} color={owner.avatarColor} size="xs" />}
                    {owner ? `${owner.firstName} ${owner.lastName}` : 'Owner'}
                  </span>
                  <span>Due {formatDate(g.dueDate)}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((r) => {
            const emp = employees.find((e) => e.id === r.employeeId);
            const rev = employees.find((e) => e.id === r.reviewerId);
            return (
              <Card key={r.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {emp && <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />}
                    <div>
                      <div className="text-sm font-bold text-ink">{emp?.firstName} {emp?.lastName}</div>
                      <div className="text-[11px] text-ink-muted">Reviewed by {rev?.firstName} {rev?.lastName}</div>
                    </div>
                  </div>
                  <Badge tone="warning"><Star className="h-3 w-3 fill-current" /> {r.rating.toFixed(1)}</Badge>
                </div>
                <p className="text-xs text-ink-secondary"><strong className="text-ink">Strengths:</strong> {r.strengths}</p>
                <p className="text-xs text-ink-secondary"><strong className="text-ink">Growth areas:</strong> {r.growthAreas}</p>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'feedback' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedback.map((f) => {
            const from = employees.find((e) => e.id === f.fromId);
            const to = employees.find((e) => e.id === f.toId);
            return (
              <Card key={f.id} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink">{from?.firstName} → {to?.firstName}</span>
                  <Badge tone={f.type === 'praise' ? 'success' : 'brand'}>{f.type}</Badge>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">“{f.message}”</p>
                <p className="text-[10px] text-ink-muted">{f.isPublic ? 'Public praise' : 'Private coaching'}</p>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={revModal} onClose={() => setRevModal(false)} title="Submit Performance Review" size="md">
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Select label="Employee" value={revForm.employeeId} onChange={(e) => setRevForm({ ...revForm, employeeId: e.target.value })}>
              {employees.slice(0, 20).map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
            </Select>
            <Select label="Rating (1–5)" value={String(revForm.rating)} onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}>
              {[5, 4.5, 4, 3.5, 3].map((v) => <option key={v} value={v}>{v.toFixed(1)}</option>)}
            </Select>
          </div>
          <Textarea label="Key Strengths" rows={3} value={revForm.strengths} onChange={(e) => setRevForm({ ...revForm, strengths: e.target.value })} />
          <Textarea label="Growth Opportunities" rows={2} value={revForm.growthAreas} onChange={(e) => setRevForm({ ...revForm, growthAreas: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setRevModal(false)}>Cancel</Button>
            <Button type="submit" variant="gradient">Save Review</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
