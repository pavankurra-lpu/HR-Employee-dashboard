import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Briefcase,
  CalendarClock,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  Clock,
  Command,
  CreditCard,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Receipt,
  Repeat,
  Settings,
  Sun,
  UserCircle2,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { cn } from '../../utils/helpers';
import { Avatar, Badge } from '../ui/Primitives';
import { NotificationsPanel } from './NotificationsPanel';
import { CommandPalette } from './CommandPalette';

export interface NavItem {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  group: string;
  badge?: number;
}

export function useNavItems(): NavItem[] {
  const { role, leaveRequests, expenses, tickets, channels, currentUserId } = useAppStore();
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'pending').length;
  const pendingExpenses = expenses.filter((e) => e.status === 'pending').length;
  const openTickets = tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length;
  const unreadChat = channels.reduce((sum, c) => sum + c.unreadCount, 0);
  const myPendingLeaves = leaveRequests.filter((l) => l.employeeId === currentUserId && l.status === 'pending').length;

  return useMemo(() => {
    if (role === 'hr') {
      return [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
        { id: 'employees', label: 'Employees', icon: Users, group: 'Workspace' },
        { id: 'attendance', label: 'Attendance & Shifts', icon: CalendarClock, group: 'Workspace' },
        { id: 'leave', label: 'Leave', icon: CalendarOff, group: 'Workspace', badge: pendingLeaves || undefined },
        { id: 'recruitment', label: 'Recruitment', icon: Briefcase, group: 'Talent' },
        { id: 'onboarding', label: 'Onboarding & Exit', icon: UserPlus, group: 'Talent' },
        { id: 'payroll', label: 'Payroll', icon: Wallet, group: 'Operations', badge: pendingExpenses || undefined },
        { id: 'performance', label: 'Performance', icon: Award, group: 'Growth' },
        { id: 'training', label: 'Training', icon: GraduationCap, group: 'Growth' },
        { id: 'chat', label: 'Community Chat', icon: MessageSquare, group: 'Connect', badge: unreadChat || undefined },
        { id: 'operations', label: 'Operations & Settings', icon: Settings, group: 'Operations', badge: openTickets || undefined },
      ];
    }
    return [
      { id: 'home', label: 'Home', icon: Home, group: 'Workspace' },
      { id: 'my-attendance', label: 'My Attendance', icon: Clock, group: 'Workspace' },
      { id: 'my-leave', label: 'My Leave', icon: CalendarOff, group: 'Workspace', badge: myPendingLeaves || undefined },
      { id: 'my-payroll', label: 'Payslips', icon: CreditCard, group: 'Finance' },
      { id: 'my-expenses', label: 'Expenses', icon: Receipt, group: 'Finance' },
      { id: 'my-performance', label: 'Goals & Feedback', icon: Award, group: 'Growth' },
      { id: 'my-training', label: 'Learning', icon: GraduationCap, group: 'Growth' },
      { id: 'chat', label: 'Community Chat', icon: MessageSquare, group: 'Connect', badge: unreadChat || undefined },
      { id: 'my-tickets', label: 'HR Helpdesk', icon: LifeBuoy, group: 'Support' },
      { id: 'my-profile', label: 'Profile & Docs', icon: UserCircle2, group: 'Support' },
    ];
  }, [role, pendingLeaves, pendingExpenses, openTickets, unreadChat, myPendingLeaves]);
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    role,
    currentUser,
    activeRoute,
    setActiveRoute,
    sidebarCollapsed,
    setSidebarCollapsed,
    theme,
    toggleTheme,
    switchRole,
    logout,
    setCommandOpen,
  } = useAppStore();

  const navItems = useNavItems();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setCommandOpen]);

  const activeNav = navItems.find((n) => n.id === activeRoute) ?? navItems[0];

  const grouped = useMemo(() => {
    const map = new Map<string, NavItem[]>();
    navItems.forEach((item) => {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [navItems]);

  const mobileBottomNav = role === 'hr'
    ? ['overview', 'employees', 'leave', 'chat', 'operations']
    : ['home', 'my-leave', 'my-payroll', 'chat', 'my-profile'];

  const handleNav = (id: string) => {
    setActiveRoute(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-surface border-r border-line transition-[width] duration-200 z-30',
          sidebarCollapsed ? 'w-[76px]' : 'w-[258px]'
        )}
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-line">
          <button
            onClick={() => handleNav(role === 'hr' ? 'overview' : 'home')}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl accent-gradient text-white shadow-glow">
              <FileText className="h-4.5 w-4.5 hidden" />
              <span className="font-display text-sm font-extrabold">P</span>
            </div>
            {!sidebarCollapsed && (
              <div className="text-left min-w-0">
                <div className="font-display text-[15px] font-extrabold tracking-tight text-ink leading-none">
                  People<span className="accent-text">Hub</span>
                </div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  {role === 'hr' ? 'HR Admin Portal' : 'Employee Portal'}
                </div>
              </div>
            )}
          </button>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors',
              sidebarCollapsed && 'hidden'
            )}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {grouped.map(([group, items]) => (
            <div key={group}>
              {!sidebarCollapsed && (
                <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  {group}
                </div>
              )}
              <div className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = activeRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNav(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={cn(
                        'relative w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150',
                        active
                          ? 'text-brand-700 dark:text-brand-300'
                          : 'text-ink-secondary hover:bg-surface-muted hover:text-ink',
                        sidebarCollapsed && 'justify-center px-0'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-active-indicator"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                          className="absolute inset-0 rounded-xl bg-brand-50 border border-brand-200/70 dark:bg-brand-500/15 dark:border-brand-500/25"
                        />
                      )}
                      {active && (
                        <motion.span
                          layoutId="sidebar-active-bar"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full accent-gradient"
                        />
                      )}
                      <Icon className={cn('relative z-10 h-[18px] w-[18px] shrink-0', active && 'text-brand-600 dark:text-brand-400')} />
                      {!sidebarCollapsed && (
                        <>
                          <span className="relative z-10 truncate flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <span className="relative z-10 rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white leading-none tabular-nums">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                      {sidebarCollapsed && item.badge && (
                        <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-brand-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom quick controls */}
        <div className="border-t border-line p-3 space-y-2">
          {sidebarCollapsed ? (
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="w-full flex items-center justify-center rounded-xl p-2 text-ink-muted hover:bg-surface-muted hover:text-ink"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => switchRole(role === 'hr' ? 'employee' : 'hr')}
              className="w-full flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-muted/70 px-3 py-2 text-xs font-semibold text-ink hover:border-brand-500/35 hover:bg-brand-50/60 dark:hover:bg-brand-500/10 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Repeat className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                Switch to {role === 'hr' ? 'Employee' : 'HR Admin'}
              </span>
              <Badge tone="brand">{role === 'hr' ? 'HR' : 'EMP'}</Badge>
            </button>
          )}

          <div className={cn('flex items-center gap-2.5 px-1.5 py-1', sidebarCollapsed && 'justify-center px-0')}>
            <Avatar
              firstName={currentUser.firstName}
              lastName={currentUser.lastName}
              color={currentUser.avatarColor}
              size="sm"
              status="online"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-ink">{currentUser.firstName} {currentUser.lastName}</p>
                <p className="truncate text-[11px] text-ink-muted">{currentUser.roleTitle}</p>
              </div>
            )}
            {!sidebarCollapsed && (
              <button
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-surface border-r border-line h-full shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between px-4 border-b border-line">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl accent-gradient text-white font-display font-extrabold">P</div>
                <div>
                  <div className="font-display text-sm font-extrabold">PeopleHub</div>
                  <div className="text-[10px] uppercase tracking-wider text-ink-muted">{role === 'hr' ? 'HR Admin' : 'Employee'}</div>
                </div>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="rounded-lg p-1.5 hover:bg-surface-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                      active ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' : 'text-ink-secondary hover:bg-surface-muted'
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && (
                      <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="border-t border-line p-3 space-y-2">
              <button
                onClick={() => { switchRole(role === 'hr' ? 'employee' : 'hr'); setMobileMenuOpen(false); }}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-muted px-3 py-2 text-xs font-semibold"
              >
                <Repeat className="h-3.5 w-3.5" /> Switch to {role === 'hr' ? 'Employee' : 'HR Admin'}
              </button>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Glassmorphic Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line glass-surface px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden rounded-xl p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink"
            >
              <Menu className="h-5 w-5" />
            </button>
            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline text-ink-muted font-medium">
                {role === 'hr' ? 'HR Admin' : 'Employee'}
              </span>
              <span className="hidden sm:inline text-ink-muted">/</span>
              <span className="truncate font-semibold text-ink">{activeNav?.label}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Command palette trigger */}
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex items-center gap-2.5 rounded-xl border border-line bg-surface/70 px-3 py-1.5 text-xs text-ink-muted hover:border-line-strong hover:text-ink transition-colors"
            >
              <Command className="h-3.5 w-3.5" />
              <span>Search or jump...</span>
              <kbd className="rounded-md bg-surface-muted border border-line px-1.5 py-0.5 text-[10px] font-semibold">⌘K</kbd>
            </button>
            <button
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette"
              className="sm:hidden rounded-xl p-2 text-ink-secondary hover:bg-surface-muted"
            >
              <Command className="h-4.5 w-4.5" />
            </button>

            {/* Quick role toggle pill */}
            <button
              onClick={() => switchRole(role === 'hr' ? 'employee' : 'hr')}
              title="Switch portal view"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface/70 px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink hover:border-brand-500/35 transition-colors"
            >
              <Repeat className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              <span>{role === 'hr' ? 'HR View' : 'Employee View'}</span>
            </button>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-xl p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            <NotificationsPanel />
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-line glass-surface px-2 py-1.5 flex items-center justify-around">
        {mobileBottomNav.map((id) => {
          const item = navItems.find((n) => n.id === id);
          if (!item) return null;
          const Icon = item.icon;
          const active = activeRoute === id;
          return (
            <button
              key={id}
              onClick={() => handleNav(id)}
              className={cn(
                'relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-semibold transition-colors',
                active ? 'text-brand-600 dark:text-brand-400' : 'text-ink-muted'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
              {item.badge && (
                <span className="absolute right-1.5 top-1 h-2 w-2 rounded-full bg-brand-600" />
              )}
            </button>
          );
        })}
      </nav>

      <CommandPalette navItems={navItems} />
    </div>
  );
};
