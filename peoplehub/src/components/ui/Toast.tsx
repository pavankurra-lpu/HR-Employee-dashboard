import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useAppStore();

  const iconMap = {
    success: { Icon: CheckCircle2, cls: 'text-[#6CC4A8]' },
    error: { Icon: AlertCircle, cls: 'text-coral' },
    warning: { Icon: AlertTriangle, cls: 'text-marigold' },
    info: { Icon: Info, cls: 'text-marigold' },
  };

  // Single compact toast centered at the top-middle below the header, or bottom-center on mobile — never covering charts/tables
  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[90] -translate-x-1/2 lg:bottom-5 flex justify-center w-[calc(100vw-2rem)] max-w-md">
      <AnimatePresence mode="wait">
        {toasts.slice(-1).map((t) => {
          const { Icon, cls } = iconMap[t.variant];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-3 rounded-panel bg-[#15211E] dark:bg-[#1E2E29] text-[#F1F4F2] border border-white/10 px-4 py-2.5 shadow-overlay max-w-full"
            >
              <Icon className={`h-4 w-4 shrink-0 ${cls}`} />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium truncate">{t.title}</p>
                {t.description && <p className="text-[11px] text-[#B8C7C1] truncate">{t.description}</p>}
              </div>
              {t.actionLabel && t.onAction && (
                <button
                  onClick={() => {
                    t.onAction?.();
                    dismissToast(t.id);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-control bg-marigold px-2.5 py-1 text-xs font-semibold text-[#15211E] hover:bg-marigold-hover transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t.actionLabel}
                </button>
              )}
              <button
                onClick={() => dismissToast(t.id)}
                className="rounded-control p-1 text-[#9FB2AB] hover:text-white transition-colors shrink-0"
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
