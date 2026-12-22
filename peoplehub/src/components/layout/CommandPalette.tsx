import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Moon, Repeat, Search, Sun, User } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import type { NavItem } from './AppShell';

export const CommandPalette: React.FC<{ navItems: NavItem[] }> = ({ navItems }) => {
  const { commandOpen, setCommandOpen, setActiveRoute, employees, role, switchRole, toggleTheme, theme, createDirectMessage } = useAppStore();
  const [query, setQuery] = useState('');

  useEffect(() => { if (!commandOpen) setQuery(''); }, [commandOpen]);
  useEffect(() => {
    if (!commandOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setCommandOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, setCommandOpen]);

  if (!commandOpen) return null;

  const q = query.trim().toLowerCase();
  const filteredNav = navItems.filter((n) => n.label.toLowerCase().includes(q));
  const filteredPeople = q.length > 0
    ? employees.filter((e) => `${e.firstName} ${e.lastName} ${e.roleTitle}`.toLowerCase().includes(q)).slice(0, 5)
    : employees.slice(0, 4);

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[12vh] px-4">
      <div onClick={() => setCommandOpen(false)} className="absolute inset-0 bg-black/45" />
      <div className="relative z-10 w-full max-w-lg rounded-panel bg-surface border border-line overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 text-ink-muted shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages or people"
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button onClick={() => setCommandOpen(false)} className="text-xs text-ink-muted hover:text-ink">Esc</button>
        </div>
        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-3">
          {filteredNav.length > 0 && (
            <div className="space-y-0.5">
              {filteredNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => { setActiveRoute(item.id); setCommandOpen(false); }} className="w-full flex items-center gap-3 rounded-control px-3 py-2 text-sm text-ink hover:bg-surface-muted">
                    <Icon className="h-4 w-4 text-ink-muted shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
                  </button>
                );
              })}
            </div>
          )}
          <div className="space-y-0.5">
            {filteredPeople.map((p) => (
              <button key={p.id} onClick={() => { if (role === 'hr') setActiveRoute('employees'); else { createDirectMessage(p.id); setActiveRoute('chat'); } setCommandOpen(false); }} className="w-full flex items-center gap-3 rounded-control px-3 py-2 text-sm text-ink hover:bg-surface-muted">
                <User className="h-4 w-4 text-ink-muted shrink-0" />
                <span className="flex-1 text-left truncate">{p.firstName} {p.lastName}</span>
                <span className="text-xs text-ink-muted truncate">{p.roleTitle}</span>
              </button>
            ))}
          </div>
          <div className="space-y-0.5 pt-2">
            <button onClick={() => { switchRole(role === 'hr' ? 'employee' : 'hr'); setCommandOpen(false); }} className="w-full flex items-center gap-3 rounded-control px-3 py-2 text-sm text-ink hover:bg-surface-muted">
              <Repeat className="h-4 w-4 text-ink-muted shrink-0" />
              <span className="flex-1 text-left">Switch to {role === 'hr' ? 'Employee portal' : 'HR portal'}</span>
            </button>
            <button onClick={() => { toggleTheme(); setCommandOpen(false); }} className="w-full flex items-center gap-3 rounded-control px-3 py-2 text-sm text-ink hover:bg-surface-muted">
              {theme === 'dark' ? <Sun className="h-4 w-4 text-ink-muted shrink-0" /> : <Moon className="h-4 w-4 text-ink-muted shrink-0" />}
              <span className="flex-1 text-left">Switch to {theme === 'dark' ? 'light' : 'dark'} mode</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
