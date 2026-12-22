import React from 'react';
import { BookOpen, Clock } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { Badge, Button, Card, ProgressBar, SectionHeader } from '../../components/ui/Primitives';

export const MyTrainingPage: React.FC = () => {
  const { currentUser, courses, enrollments, enrollInCourse, updateEnrollmentProgress } = useAppStore();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Learning"
        subtitle="Enroll in skill tracks and update your progress as you complete modules."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => {
          const enr = enrollments.find((e) => e.courseId === c.id && e.employeeId === currentUser.id);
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
                  <p className="mt-1 text-xs text-ink-secondary">{c.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-[11px] text-ink-muted">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {c.durationHours}h</span>
                    <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {c.modules} modules</span>
                  </div>
                </div>

                {enr ? (
                  <div className="space-y-2.5 pt-3 border-t border-line">
                    <div className="flex justify-between text-xs">
                      <Badge tone={enr.status === 'completed' ? 'success' : 'brand'}>{enr.status.replace('_', ' ')}</Badge>
                      <span className="font-bold text-ink tabular-nums">{enr.progress}%</span>
                    </div>
                    <ProgressBar value={enr.progress} height="h-1.5" />
                    {enr.progress < 100 && (
                      <Button size="sm" variant="secondary" className="w-full" onClick={() => updateEnrollmentProgress(enr.id, Math.min(100, enr.progress + 25))}>
                        Mark +25% Progress
                      </Button>
                    )}
                  </div>
                ) : (
                  <Button variant="gradient" size="sm" className="w-full" onClick={() => enrollInCourse(c.id)}>
                    Enroll in Course
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
