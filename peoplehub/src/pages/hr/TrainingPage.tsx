import React, { useState } from 'react';
import { BookOpen, Clock, GraduationCap, Plus, UserPlus } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Course } from '../../types';
import { Avatar, Badge, Button, Card, Input, Modal, ProgressBar, SectionHeader, Select, Textarea } from '../../components/ui/Primitives';

export const TrainingPage: React.FC = () => {
  const { courses, enrollments, employees, addCourse, enrollInCourse } = useAppStore();
  const [courseModal, setCourseModal] = useState(false);
  const [assignCourse, setAssignCourse] = useState<Course | null>(null);
  const [assignEmpId, setAssignEmpId] = useState('emp-07');
  const [form, setForm] = useState({
    title: '',
    category: 'Engineering' as Course['category'],
    durationHours: 3,
    instructor: 'Maya Patel',
    level: 'Intermediate' as Course['level'],
    mandatory: false,
    description: '',
    modules: 5,
    accent: '#123C35',
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addCourse(form);
    setCourseModal(false);
    setForm({ ...form, title: '', description: '' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Training & Learning"
        subtitle="Publish courses, assign mandatory compliance tracks, and monitor completion rates."
        action={
          <Button variant="primary" onClick={() => setCourseModal(true)}>
            <Plus className="h-4 w-4" /> New Course
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => {
          const enrolled = enrollments.filter((e) => e.courseId === c.id);
          const avg = enrolled.length > 0 ? Math.round(enrolled.reduce((s, e) => s + e.progress, 0) / enrolled.length) : 0;
          return (
            <Card key={c.id} className="overflow-hidden flex flex-col">
              <div className="h-2 w-full" style={{ backgroundColor: c.accent }} />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="brand">{c.category}</Badge>
                    {c.mandatory ? <Badge tone="danger">Mandatory</Badge> : <Badge tone="neutral">{c.level}</Badge>}
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-ink">{c.title}</h3>
                  <p className="mt-1 text-xs text-ink-secondary line-clamp-2">{c.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-[11px] text-ink-muted">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {c.durationHours}h</span>
                    <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {c.modules} modules</span>
                    <span>By {c.instructor}</span>
                  </div>
                </div>
                <div className="space-y-2.5 pt-3 border-t border-line">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink-muted">{enrolled.length} enrolled</span>
                    <span className="font-bold text-ink">{avg}% avg progress</span>
                  </div>
                  <ProgressBar value={avg} height="h-1.5" />
                  <Button size="sm" variant="secondary" className="w-full" onClick={() => setAssignCourse(c)}>
                    <UserPlus className="h-3.5 w-3.5" /> Assign Employee
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <GraduationCap className="h-4 w-4 text-evergreen dark:text-marigold" />
          <h3 className="font-display text-sm font-bold text-ink">Active Enrollments</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {enrollments.map((en) => {
            const emp = employees.find((e) => e.id === en.employeeId);
            const crs = courses.find((c) => c.id === en.courseId);
            if (!emp || !crs) return null;
            return (
              <div key={en.id} className="rounded-control border border-line p-3 flex items-center gap-3">
                <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <span className="truncate text-xs font-bold text-ink">{emp.firstName} {emp.lastName}</span>
                    <Badge tone={en.status === 'completed' ? 'success' : 'brand'}>{en.progress}%</Badge>
                  </div>
                  <p className="truncate text-[11px] text-ink-muted">{crs.title}</p>
                  <ProgressBar value={en.progress} className="mt-1.5" height="h-1" />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal open={courseModal} onClose={() => setCourseModal(false)} title="Create Course" size="md">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Course title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Course['category'] })}>
              <option value="Engineering">Engineering</option>
              <option value="Leadership">Leadership</option>
              <option value="Compliance">Compliance</option>
              <option value="Product">Product</option>
              <option value="Design">Design</option>
              <option value="Wellbeing">Wellbeing</option>
            </Select>
            <Input label="Duration (hours)" type="number" step="0.5" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: Number(e.target.value) })} />
          </div>
          <Textarea label="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCourseModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Publish Course</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(assignCourse)} onClose={() => setAssignCourse(null)} title={`Assign: ${assignCourse?.title ?? ''}`} size="sm">
        <div className="space-y-4">
          <Select label="Select Employee" value={assignEmpId} onChange={(e) => setAssignEmpId(e.target.value)}>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.department})</option>)}
          </Select>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAssignCourse(null)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (assignCourse) enrollInCourse(assignCourse.id, assignEmpId);
                setAssignCourse(null);
              }}
            >
              Assign Course
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
