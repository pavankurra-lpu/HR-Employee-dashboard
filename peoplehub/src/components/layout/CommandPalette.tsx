import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Moon, Repeat, Search, Sun, User } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import type { NavItem } from './AppShell';

export const CommandPalette: React.FC<{ navItems: NavItem[] }> = ({ navItems }) => {
  const {
    commandOpen,
    setCommandOpen,
    setActiveRoute,
    employees,
    role,
    switchRole,
    toggleTheme,
    theme,
    createDirectMessage,
  } = useAppStore();

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!commandOpen) setQuery('');
  }, [commandOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCommandOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, setCommandOpen]);

  const q = query.trim().toLowerCase();

  const filteredNav = useMemo(
    () => navItems.filter((n) => n.label.toLowerCase().includes(q) || n.group.toLowerCase().includes(q)),
    [navItems, q]
  );

  const filteredPeople = useMemo(
    () =>
      q.length > 0
        ? employees
            .filter((e) => `${e.firstName} ${e.lastName} ${e.roleTitle} ${e.department}`.toLowerCase().includes(q))
            .slice(0, 5)
        : employees.slice(0, 4),
    [employees, q]
  );

  return (
    <AnimatePresence>
      {commandOpen && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[14vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandOpen(false)}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: 'spring', stiffness: 450, damping: 34 }}
            className="relative z-10 w-full max-w-xl rounded-2xl glass-surface border shadow-glass overflow-hidden"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <Search className="h-4.5 w-4.5 text-ink-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to pages, people, or quick actions..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <kbd className="rounded-md border border-line bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                ESC
              </kbd>
            </div>
            <div className="max-h-[58vh] overflow-y-auto p-2 space-y-3">
              {filteredNav.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">Navigate</div>
                  {filteredNav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveRoute(item.id);
                          setCommandOpen(false);
                        }}
                        className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink hover:bg-surface-muted transition-colors"
                      >
                        <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                        <span className="flex-1 text-left font-medium">{item.label}</span>
                        <span className="text-[11px] text-ink-muted">{item.group}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
                      </button>
                    );
                  })}
                </div>
              )}

              <div>
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">People</div>
                {filteredPeople.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      if (role === 'hr') {
                        setActiveRoute('employees');
                      } else {
                        createDirectMessage(p.id);
                        setActiveRoute('chat');
                      }
                      setCommandOpen(false);
                    }}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink hover:bg-surface-muted transition-colors"
                  >
                    <User className="h-4 w-4 text-ink-muted" />
                    <div className="flex-1 text-left min-w-0">
                      <div className="font-medium truncate">{p.firstName} {p.lastName}</div>
                      <div className="text-[11px] text-ink-muted truncate">{p.roleTitle}</div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-ink-muted">{role === 'hr' ? 'Directory' : 'Message'}</span>
                  </button>
                ))}
              </div>

              <div>
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">Quick Actions</div>
                <button
                  onClick={() => {
                    switchRole(role === 'hr' ? 'employee' : 'hr');
                    setCommandOpen(false);
                  }}
                  className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink hover:bg-surface-muted transition-colors"
                >
                  <Repeat className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  <span className="flex-1 text-left font-medium">Switch to {role === 'hr' ? 'Employee Portal' : 'HR Admin Portal'}</span>
                </button>
                <button
                  onClick={() => {
                    toggleTheme();
                    setCommandOpen(false);
                  }}
                  className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-ink hover:bg-surface-muted transition-colors"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-500" />}
                  <span className="flex-1 text-left font-medium">Toggle {theme === 'dark' ? 'Light' : 'Dark'} Theme</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
