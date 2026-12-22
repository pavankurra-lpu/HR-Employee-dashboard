import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useAppStore();

  const iconMap = {
    success: { Icon: CheckCircle2, cls: 'text-[#4ADE80]' },
    error: { Icon: AlertCircle, cls: 'text-[#F87171]' },
    warning: { Icon: AlertTriangle, cls: 'text-[#FBBF24]' },
    info: { Icon: Info, cls: 'text-[#60A5FA]' },
  };

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 flex justify-center w-[calc(100vw-2rem)] max-w-md">
      <AnimatePresence mode="wait">
        {toasts.slice(-1).map((t) => {
          const { Icon, cls } = iconMap[t.variant];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16 }}
              role="status"
              aria-live="polite"
              className="pointer-events-auto flex items-center gap-3 rounded-control bg-[#111827] text-white px-4 py-2.5 max-w-full"
            >
              <Icon className={`h-4 w-4 shrink-0 ${cls}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{t.title}</p>
                {t.description && <p className="text-xs text-[#D1D5DB] truncate">{t.description}</p>}
              </div>
              {t.actionLabel && t.onAction && (
                <button
                  onClick={() => { t.onAction?.(); dismissToast(t.id); }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-control bg-accent px-2.5 py-1 text-xs font-medium text-white hover:bg-accent-hover transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t.actionLabel}
                </button>
              )}
              <button onClick={() => dismissToast(t.id)} className="rounded-control p-1 text-[#9CA3AF] hover:text-white transition-colors shrink-0" aria-label="Dismiss notification">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
