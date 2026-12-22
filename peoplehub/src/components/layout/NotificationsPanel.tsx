import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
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

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label="Notifications" className="relative rounded-control p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors">
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-panel bg-surface border border-line overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-line">
              <h4 className="text-sm font-semibold text-ink">Notifications ({unreadCount})</h4>
              {unreadCount > 0 && (
                <button onClick={markAllNotificationsRead} className="inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline">
                  <CheckCheck className="h-3.5 w-3.5" /> Mark read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {visible.length === 0 ? (
                <div className="p-6 text-center text-xs text-ink-muted">You are all caught up</div>
              ) : (
                visible.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => { markNotificationRead(n.id); if (n.route) setActiveRoute(n.route); setOpen(false); }}
                    className={cn('w-full text-left px-4 py-3 hover:bg-surface-muted transition-colors', !n.read && 'bg-accent-soft')}
                  >
                    <p className="text-xs font-semibold text-ink">{n.title}</p>
                    <p className="mt-0.5 text-xs text-ink-secondary line-clamp-2">{n.message}</p>
                    <p className="mt-1 text-xs text-ink-muted">{formatRelativeTime(n.createdAt)}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
