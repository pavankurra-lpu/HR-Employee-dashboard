import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { cn } from '../../utils/helpers';

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useAppStore();

  const meta = {
    success: { icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', ring: 'border-emerald-200 dark:border-emerald-500/30' },
    error: { icon: AlertCircle, color: 'text-rose-600 dark:text-rose-400', ring: 'border-rose-200 dark:border-rose-500/30' },
    warning: { icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400', ring: 'border-amber-200 dark:border-amber-500/30' },
    info: { icon: Info, color: 'text-brand-600 dark:text-brand-400', ring: 'border-brand-200 dark:border-brand-500/30' },
  };

  return (
    <div className="fixed bottom-20 right-4 z-[90] flex flex-col gap-2.5 md:bottom-5 md:right-5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => {
          const m = meta[t.variant];
          const Icon = m.icon;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-2xl glass-surface border p-3.5 shadow-glass',
                m.ring
              )}
            >
              <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', m.color)} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink">{t.title}</p>
                {t.description && <p className="mt-0.5 text-xs text-ink-secondary">{t.description}</p>}
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="rounded-lg p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
