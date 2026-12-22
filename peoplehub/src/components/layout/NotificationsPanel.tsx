import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { cn, formatRelativeTime } from '../../utils/helpers';

export const NotificationsPanel: React.FC = () => {
  const { notifications, role, currentUserId, markNotificationRead, markAllNotificationsRead, setActiveRoute } = useAppStore();
  const [open, setOpen] = useState(false);

  const visible = useMemo(
    () => notifications.filter((n) => n.audience === 'all' || n.audience === role || n.audience === currentUserId),
    [notifications, role, currentUserId]
  );
  const unreadCount = visible.filter((n) => !n.read).length;

  const iconMap = {
    info: { Icon: Info, cls: 'text-brand-600 bg-brand-50 dark:bg-brand-500/15 dark:text-brand-300' },
    success: { Icon: CheckCircle2, cls: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-300' },
    warning: { Icon: AlertTriangle, cls: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300' },
    alert: { Icon: AlertCircle, cls: 'text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-300' },
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative rounded-xl p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
      >
        <Bell className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              className="absolute right-0 mt-2 z-50 w-80 sm:w-96 rounded-2xl glass-surface border shadow-glass overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <div>
                  <h4 className="font-display text-sm font-bold text-ink">Notifications</h4>
                  <p className="text-[11px] text-ink-muted">{unreadCount} unread</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/15"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-line">
                {visible.length === 0 ? (
                  <div className="p-8 text-center text-xs text-ink-muted">You’re all caught up.</div>
                ) : (
                  visible.map((n) => {
                    const { Icon, cls } = iconMap[n.type];
                    return (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.route) setActiveRoute(n.route);
                          setOpen(false);
                        }}
                        className={cn(
                          'w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted/60',
                          !n.read && 'bg-brand-50/40 dark:bg-brand-500/5'
                        )}
                      >
                        <div className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl', cls)}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-ink">{n.title}</p>
                            {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />}
                          </div>
                          <p className="mt-0.5 text-[11px] text-ink-secondary line-clamp-2">{n.message}</p>
                          <p className="mt-1 text-[10px] text-ink-muted">{formatRelativeTime(n.createdAt)}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
