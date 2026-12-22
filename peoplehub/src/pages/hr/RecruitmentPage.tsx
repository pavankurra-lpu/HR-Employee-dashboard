import React, { useState } from 'react';
import { Briefcase, Calendar, GripVertical, MapPin, Plus, Star } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Candidate, CandidateStage, DepartmentId, WorkMode } from '../../types';
import { Avatar, Badge, Button, Card, Input, Modal, SectionHeader, Select, Tabs, Textarea } from '../../components/ui/Primitives';
import { cn, formatCurrency, formatDate } from '../../utils/helpers';

const STAGES: { id: CandidateStage; label: string; tone: 'neutral' | 'brand' | 'cyan' | 'warning' | 'success' | 'danger' }[] = [
  { id: 'applied', label: 'Applied', tone: 'neutral' },
  { id: 'screening', label: 'Screening', tone: 'cyan' },
  { id: 'interview', label: 'Interview', tone: 'brand' },
  { id: 'offer', label: 'Offer', tone: 'warning' },
  { id: 'hired', label: 'Hired', tone: 'success' },
  { id: 'rejected', label: 'Rejected', tone: 'danger' },
];

export const RecruitmentPage: React.FC = () => {
  const { jobs, candidates, departments, addJobPosting, updateJobStatus, addCandidate, moveCandidateStage, updateCandidate } = useAppStore();
  const [tab, setTab] = useState('pipeline');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [jobModal, setJobModal] = useState(false);
  const [candModal, setCandModal] = useState(false);
  const [activeCand, setActiveCand] = useState<Candidate | null>(null);

  const [jobForm, setJobForm] = useState({
    title: '',
    department: 'engineering' as DepartmentId,
    location: 'San Francisco / Remote',
    workMode: 'Hybrid' as WorkMode,
    type: 'Full-time' as 'Full-time' | 'Contract' | 'Internship',
    salaryRange: '$130k – $160k',
    openings: 1,
    description: '',
  });

  const [candForm, setCandForm] = useState({
    jobId: jobs[0]?.id ?? 'job-1',
    name: '',
    email: '',
    experienceYears: 5,
    source: 'LinkedIn',
    notes: '',
  });

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title.trim()) return;
    addJobPosting({ ...jobForm, status: 'open' });
    setJobModal(false);
    setJobForm({ ...jobForm, title: '', description: '' });
  };

  const handleAddCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candForm.name.trim() || !candForm.email.includes('@')) return;
    addCandidate({
      ...candForm,
      avatarColor: '#123C35',
      stage: 'applied',
      rating: 4.3,
    });
    setCandModal(false);
    setCandForm({ ...candForm, name: '', email: '', notes: '' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Recruitment"
        subtitle="Drag candidates across pipeline stages, schedule interviews, and manage open roles"
        action={
          <>
            <Button variant="secondary" onClick={() => setCandModal(true)}>
              <Plus className="h-4 w-4" /> Add Candidate
            </Button>
            <Button variant="primary" onClick={() => setJobModal(true)}>
              <Briefcase className="h-4 w-4" /> Post Role
            </Button>
          </>
        }
      />

      <Tabs
        tabs={[
          { id: 'pipeline', label: 'Candidate Pipeline', count: candidates.length },
          { id: 'jobs', label: 'Job Postings', count: jobs.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'pipeline' ? (
        <div className="overflow-x-auto pb-4">
          <div className="grid grid-flow-col auto-cols-[268px] gap-3.5">
            {STAGES.map((stage) => {
              const items = candidates.filter((c) => c.stage === stage.id);
              return (
                <div
                  key={stage.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggingId) {
                      moveCandidateStage(draggingId, stage.id);
                      setDraggingId(null);
                    }
                  }}
                  className={cn(
                    'flex flex-col rounded-panel border border-line bg-canvas p-3 min-h-[420px] transition-colors',
                    draggingId && 'border-dashed border-evergreen/60'
                  )}
                >
                  <div className="mb-3 flex items-center justify-between px-1">
                    <span className="font-display text-xs font-bold text-ink">{stage.label}</span>
                    <Badge tone={stage.tone}>{items.length}</Badge>
                  </div>
                  <div className="space-y-2.5 flex-1">
                    {items.map((cand) => {
                      const job = jobs.find((j) => j.id === cand.jobId);
                      return (
                        <div
                          key={cand.id}
                          draggable
                          onDragStart={() => setDraggingId(cand.id)}
                          onDragEnd={() => setDraggingId(null)}
                          onClick={() => setActiveCand(cand)}
                          className="cursor-grab active:cursor-grabbing rounded-panel border border-line bg-surface p-3.5  hover:border-accent  transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Avatar firstName={cand.name.split(' ')[0]} lastName={cand.name.split(' ')[1] ?? ''} color={cand.avatarColor} size="sm" />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-ink">{cand.name}</p>
                                <p className="truncate text-[10px] text-ink-muted">{job?.title ?? 'Open Role'}</p>
                              </div>
                            </div>
                            <GripVertical className="h-3.5 w-3.5 text-ink-muted shrink-0" />
                          </div>
                          <div className="mt-3 flex items-center justify-between text-[11px]">
                            <span className="inline-flex items-center gap-1 font-semibold text-warning-text">
                              <Star className="h-3 w-3 fill-current" /> {cand.rating.toFixed(1)}
                            </span>
                            <span className="text-ink-muted">{cand.experienceYears}y exp · {cand.source}</span>
                          </div>
                          {cand.interviewDate && (
                            <div className="mt-2 flex items-center gap-1 rounded-control bg-accent-soft px-2 py-1 text-[10px] font-semibold text-accent-text">
                              <Calendar className="h-3 w-3" /> {formatDate(cand.interviewDate, { month: 'short', day: 'numeric' })}
                            </div>
                          )}
                          {cand.offerAmount && (
                            <div className="mt-2 flex items-center justify-between text-[10px] font-semibold">
                              <span className="text-success-text">{formatCurrency(cand.offerAmount)}</span>
                              <Badge tone={cand.offerStatus === 'accepted' ? 'success' : 'warning'}>{cand.offerStatus ?? 'draft'}</Badge>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => {
            const dept = departments.find((d) => d.id === job.department);
            const applicants = candidates.filter((c) => c.jobId === job.id).length;
            return (
              <Card key={job.id} className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="brand">{dept?.name}</Badge>
                    <Badge tone={job.status === 'open' ? 'success' : job.status === 'paused' ? 'warning' : 'neutral'} dot>{job.status}</Badge>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-ink">{job.title}</h3>
                  <p className="mt-1 text-xs text-ink-secondary line-clamp-2">{job.description}</p>
                  <div className="mt-3 space-y-1 text-xs text-ink-muted">
                    <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {job.location} ({job.workMode})</div>
                    <div className="font-semibold text-ink">{job.salaryRange} · {job.openings} opening(s)</div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-line flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-secondary">{applicants} applicants</span>
                  <select
                    value={job.status}
                    onChange={(e) => updateJobStatus(job.id, e.target.value as 'open' | 'paused' | 'closed')}
                    className="rounded-control border border-line bg-surface-muted px-2 py-1 text-xs font-medium text-ink"
                  >
                    <option value="open">Open</option>
                    <option value="paused">Paused</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Candidate Detail Modal */}
      <Modal
        open={Boolean(activeCand)}
        onClose={() => setActiveCand(null)}
        title={activeCand?.name ?? ''}
        subtitle={activeCand?.email}
        size="md"
      >
        {activeCand && (
          <div className="space-y-4">
            <div className="text-xs">
              <a href={`mailto:${activeCand.email}`} className="text-accent-text hover:underline">
                {activeCand.email}
              </a>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Pipeline Stage"
                value={activeCand.stage}
                onChange={(e) => {
                  const s = e.target.value as CandidateStage;
                  moveCandidateStage(activeCand.id, s);
                  setActiveCand({ ...activeCand, stage: s });
                }}
              >
                {STAGES.map((st) => <option key={st.id} value={st.id}>{st.label}</option>)}
              </Select>
              <Select
                label="Offer Status"
                value={activeCand.offerStatus ?? 'draft'}
                onChange={(e) => {
                  const v = e.target.value as Candidate['offerStatus'];
                  updateCandidate(activeCand.id, { offerStatus: v });
                  setActiveCand({ ...activeCand, offerStatus: v });
                }}
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="accepted">Accepted</option>
                <option value="declined">Declined</option>
              </Select>
            </div>
            <Input
              label="Schedule Interview Date"
              type="date"
              value={activeCand.interviewDate?.slice(0, 10) ?? ''}
              onChange={(e) => {
                updateCandidate(activeCand.id, { interviewDate: e.target.value });
                setActiveCand({ ...activeCand, interviewDate: e.target.value });
              }}
            />
            <Input
              label="Offer Amount (USD)"
              type="number"
              value={activeCand.offerAmount ?? ''}
              placeholder="e.g. 165000"
              onChange={(e) => {
                const amount = Number(e.target.value);
                updateCandidate(activeCand.id, { offerAmount: amount });
                setActiveCand({ ...activeCand, offerAmount: amount });
              }}
            />
            <div className="rounded-control bg-surface-muted p-3 text-xs text-ink-secondary">
              <span className="font-bold text-ink">Recruiter Notes:</span> {activeCand.notes}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={jobModal} onClose={() => setJobModal(false)} title="Create Job Posting" size="md">
        <form onSubmit={handleAddJob} className="space-y-4">
          <Input label="Role Title" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} placeholder="Senior Data Scientist" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Department" value={jobForm.department} onChange={(e) => setJobForm({ ...jobForm, department: e.target.value as DepartmentId })}>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
            <Input label="Salary Range" value={jobForm.salaryRange} onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Location" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} />
            <Input label="Openings" type="number" min={1} value={jobForm.openings} onChange={(e) => setJobForm({ ...jobForm, openings: Number(e.target.value) })} />
          </div>
          <Textarea label="Description" rows={3} value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setJobModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Publish Role</Button>
          </div>
        </form>
      </Modal>

      <Modal open={candModal} onClose={() => setCandModal(false)} title="Add Candidate" size="md">
        <form onSubmit={handleAddCandidate} className="space-y-4">
          <Select label="Role" value={candForm.jobId} onChange={(e) => setCandForm({ ...candForm, jobId: e.target.value })}>
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Full Name" value={candForm.name} onChange={(e) => setCandForm({ ...candForm, name: e.target.value })} />
            <Input label="Email" type="email" value={candForm.email} onChange={(e) => setCandForm({ ...candForm, email: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Experience (yrs)" type="number" value={candForm.experienceYears} onChange={(e) => setCandForm({ ...candForm, experienceYears: Number(e.target.value) })} />
            <Input label="Source" value={candForm.source} onChange={(e) => setCandForm({ ...candForm, source: e.target.value })} />
          </div>
          <Textarea label="Notes" rows={2} value={candForm.notes} onChange={(e) => setCandForm({ ...candForm, notes: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCandModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Add to Pipeline</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
