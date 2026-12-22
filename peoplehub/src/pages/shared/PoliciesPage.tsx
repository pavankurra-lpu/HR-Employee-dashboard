import React from 'react';
import { FileText } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { SectionHeader } from '../../components/ui/Primitives';
import { formatDate } from '../../utils/helpers';

export const PoliciesPage: React.FC = () => {
  const { policies } = useAppStore();

  return (
    <div className="space-y-8 max-w-4xl">
      <SectionHeader
        title="Company policies"
        subtitle="Current workplace handbooks covering remote work, leave, expenses, and security"
      />

      <div className="space-y-8">
        {policies.map((p) => (
          <article key={p.id} className="bg-surface rounded-panel p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-accent shrink-0" />
                <h2 className="text-lg font-semibold text-ink">{p.title}</h2>
              </div>
              <span className="text-xs text-ink-muted">
                {p.category} · {p.version} · Updated {formatDate(p.updatedAt)} · {p.readTime}
              </span>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">{p.summary}</p>
            <div className="space-y-3 pt-2">
              {p.sections.map((sec) => (
                <div key={sec.heading}>
                  <h3 className="text-sm font-semibold text-ink">{sec.heading}</h3>
                  <p className="mt-1 text-sm text-ink-secondary leading-relaxed">{sec.content}</p>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
