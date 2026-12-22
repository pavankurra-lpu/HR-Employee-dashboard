import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, Bell, CheckCheck, CheckCircle2, Info } from 'lucide-react';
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
    info: { Icon: Info, cls: 'text-evergreen bg-evergreen-soft dark:text-[#9FD3C5]' },
    success: { Icon: CheckCircle2, cls: 'text-moss-ink bg-moss-soft' },
    warning: { Icon: AlertTriangle, cls: 'text-marigold-ink bg-marigold-soft' },
    alert: { Icon: AlertCircle, cls: 'text-coral-ink bg-coral-soft' },
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative rounded-control p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-coral ring-2 ring-surface" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.14 }}
              className="absolute right-0 mt-2 z-50 w-80 sm:w-96 rounded-panel bg-surface border border-line shadow-menu overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <div>
                  <h4 className="font-display text-sm font-bold text-ink">Notifications</h4>
                  <p className="text-[11px] text-ink-muted">{unreadCount} unread</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 rounded-control px-2 py-1 text-xs font-medium text-evergreen hover:bg-evergreen-soft dark:text-marigold dark:hover:bg-white/5"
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
                          !n.read && 'bg-evergreen-soft/35'
                        )}
                      >
                        <div className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-control', cls)}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-ink">{n.title}</p>
                            {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />}
                          </div>
                          <p className="mt-0.5 text-xs text-ink-secondary line-clamp-2">{n.message}</p>
                          <p className="mt-1 text-[11px] text-ink-muted">{formatRelativeTime(n.createdAt)}</p>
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
