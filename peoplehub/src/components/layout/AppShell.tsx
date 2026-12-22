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
  CreditCard,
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
  Search,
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
import { Avatar } from '../ui/Primitives';
import { NotificationsPanel } from './NotificationsPanel';
import { CommandPalette } from './CommandPalette';

export interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  icon: React.FC<{ className?: string }>;
  group: 'Workspace' | 'People' | 'Time' | 'Pay' | 'Growth';
  badge?: number;
}

export function useNavItems(): NavItem[] {
  const { role, leaveRequests, expenses, tickets, channels, currentUserId } = useAppStore();
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'pending').length;
  const pendingExpenses = expenses.filter((e) => e.status === 'pending').length;
  const openTickets = tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length;
  const unreadChat = channels.reduce((sum, c) => sum + c.unreadCount, 0);
  const myPendingLeaves = leaveRequests.filter((l) => l.employeeId === currentUserId && l.status === 'pending').length;

  // Groups strictly: People, Time, Pay, Growth, Workspace — each listed ONCE
  return useMemo(() => {
    if (role === 'hr') {
      return [
        { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard, group: 'Workspace' },
        { id: 'chat', label: 'Community chat', shortLabel: 'Chat', icon: MessageSquare, group: 'Workspace', badge: unreadChat || undefined },
        { id: 'operations', label: 'Operations & settings', shortLabel: 'Ops', icon: Settings, group: 'Workspace', badge: openTickets || undefined },
        { id: 'employees', label: 'Employees', shortLabel: 'People', icon: Users, group: 'People' },
        { id: 'recruitment', label: 'Recruitment', icon: Briefcase, group: 'People' },
        { id: 'onboarding', label: 'Onboarding & exit', icon: UserPlus, group: 'People' },
        { id: 'attendance', label: 'Attendance & shifts', icon: CalendarClock, group: 'Time' },
        { id: 'leave', label: 'Leave', shortLabel: 'Leave', icon: CalendarOff, group: 'Time', badge: pendingLeaves || undefined },
        { id: 'payroll', label: 'Payroll', icon: Wallet, group: 'Pay', badge: pendingExpenses || undefined },
        { id: 'performance', label: 'Performance', icon: Award, group: 'Growth' },
        { id: 'training', label: 'Training', icon: GraduationCap, group: 'Growth' },
      ];
    }
    return [
      { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home, group: 'Workspace' },
      { id: 'chat', label: 'Community chat', shortLabel: 'Chat', icon: MessageSquare, group: 'Workspace', badge: unreadChat || undefined },
      { id: 'my-tickets', label: 'HR helpdesk', icon: LifeBuoy, group: 'Workspace' },
      { id: 'my-profile', label: 'Profile & docs', shortLabel: 'Profile', icon: UserCircle2, group: 'People' },
      { id: 'my-attendance', label: 'My attendance', icon: Clock, group: 'Time' },
      { id: 'my-leave', label: 'My leave', shortLabel: 'Leave', icon: CalendarOff, group: 'Time', badge: myPendingLeaves || undefined },
      { id: 'my-payroll', label: 'Payslips', shortLabel: 'Pay', icon: CreditCard, group: 'Pay' },
      { id: 'my-expenses', label: 'Expenses', icon: Receipt, group: 'Pay' },
      { id: 'my-performance', label: 'Goals & feedback', icon: Award, group: 'Growth' },
      { id: 'my-training', label: 'Learning', icon: GraduationCap, group: 'Growth' },
    ];
  }, [role, pendingLeaves, pendingExpenses, openTickets, unreadChat, myPendingLeaves]);
}

const GROUP_ORDER: NavItem['group'][] = ['Workspace', 'People', 'Time', 'Pay', 'Growth'];

const BrandMark: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div className="flex items-center gap-2.5 min-w-0">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-marigold text-[#15211E] font-display text-sm font-extrabold">
      P
    </div>
    {!compact && (
      <div className="min-w-0 text-left">
        <div className="font-display text-[15px] font-bold tracking-tight text-sidebar-text leading-none">
          PeopleHub
        </div>
        <div className="mt-1 text-[11px] text-sidebar-muted leading-none">
          Office workspace
        </div>
      </div>
    )}
  </div>
);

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
    return GROUP_ORDER.map((group) => ({
      group,
      items: navItems.filter((item) => item.group === group),
    })).filter((g) => g.items.length > 0);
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
      {/* Desktop Evergreen Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-sidebar text-sidebar-text border-r border-sidebar-border transition-[width] duration-200 z-30',
          sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
          <button
            onClick={() => handleNav(role === 'hr' ? 'overview' : 'home')}
            className="flex items-center overflow-hidden focus-visible:outline-marigold"
          >
            <BrandMark compact={sidebarCollapsed} />
          </button>
          {!sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="rounded-control p-1.5 text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-text transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Grouped Navigation — each group listed once, sentence case */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {grouped.map(({ group, items }) => (
            <div key={group}>
              {!sidebarCollapsed && (
                <div className="px-2.5 mb-1.5 text-[11px] font-medium text-sidebar-muted">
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
                        'relative w-full flex items-center gap-2.5 rounded-control px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
                        active
                          ? 'text-[#FFFFFF]'
                          : 'text-sidebar-text/80 hover:bg-sidebar-hover hover:text-[#FFFFFF]',
                        sidebarCollapsed && 'justify-center px-0'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-active-bg"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute inset-0 rounded-control bg-sidebar-active"
                        />
                      )}
                      {active && (
                        <motion.span
                          layoutId="sidebar-active-bar"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-marigold"
                        />
                      )}
                      <Icon className={cn('relative z-10 h-4 w-4 shrink-0', active ? 'text-marigold' : 'text-sidebar-muted')} />
                      {!sidebarCollapsed && (
                        <>
                          <span className="relative z-10 truncate flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <span className="relative z-10 rounded-full bg-marigold px-1.5 py-0.5 text-[10px] font-semibold text-[#15211E] leading-none tabular-nums">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                      {sidebarCollapsed && item.badge && (
                        <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-marigold" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom controls */}
        <div className="border-t border-sidebar-border p-3 space-y-2">
          {sidebarCollapsed ? (
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="w-full flex items-center justify-center rounded-control p-2 text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-text"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => switchRole(role === 'hr' ? 'employee' : 'hr')}
              className="w-full flex items-center justify-between gap-2 rounded-control border border-sidebar-border bg-white/5 px-2.5 py-2 text-xs font-medium text-sidebar-text hover:bg-white/10 transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <Repeat className="h-3.5 w-3.5 text-marigold shrink-0" />
                Switch to {role === 'hr' ? 'Employee' : 'HR Admin'}
              </span>
            </button>
          )}

          <div className={cn('flex items-center gap-2.5 px-1 py-1', sidebarCollapsed && 'justify-center px-0')}>
            <Avatar
              firstName={currentUser.firstName}
              lastName={currentUser.lastName}
              color={currentUser.avatarColor}
              size="sm"
              status="online"
            />
            {!sidebarCollapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-sidebar-text">{currentUser.firstName} {currentUser.lastName}</p>
                  <p className="truncate text-[11px] text-sidebar-muted">{role === 'hr' ? 'HR Admin' : 'Employee'}</p>
                </div>
                <button
                  onClick={logout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="rounded-control p-1.5 text-sidebar-muted hover:bg-white/10 hover:text-white transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-[#0A1412]/55" onClick={() => setMobileMenuOpen(false)} />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="relative z-10 flex w-[272px] max-w-[82vw] flex-col bg-sidebar text-sidebar-text h-full shadow-drawer"
          >
            <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
              <BrandMark />
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-control p-1.5 text-sidebar-muted hover:bg-sidebar-hover hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {grouped.map(({ group, items }) => (
                <div key={group}>
                  <div className="px-2.5 mb-1.5 text-[11px] font-medium text-sidebar-muted">{group}</div>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = activeRoute === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleNav(item.id)}
                          className={cn(
                            'w-full flex items-center gap-2.5 rounded-control px-2.5 py-2 text-sm font-medium',
                            active ? 'bg-sidebar-active text-white' : 'text-sidebar-text/80 hover:bg-sidebar-hover'
                          )}
                        >
                          <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-marigold' : 'text-sidebar-muted')} />
                          <span className="flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <span className="rounded-full bg-marigold px-1.5 py-0.5 text-[10px] font-semibold text-[#15211E] tabular-nums">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-sidebar-border p-3 space-y-2">
              <button
                onClick={() => { switchRole(role === 'hr' ? 'employee' : 'hr'); setMobileMenuOpen(false); }}
                className="w-full flex items-center justify-center gap-2 rounded-control border border-sidebar-border bg-white/5 px-3 py-2 text-xs font-medium text-white"
              >
                <Repeat className="h-3.5 w-3.5 text-marigold" /> Switch to {role === 'hr' ? 'Employee' : 'HR Admin'}
              </button>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 rounded-control px-3 py-2 text-xs font-medium text-coral hover:bg-white/5"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Flat Tonal Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden rounded-control p-2 -ml-2 text-ink-secondary hover:bg-surface-muted hover:text-ink"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <span className="hidden sm:inline text-ink-muted">{activeNav?.group}</span>
              <span className="hidden sm:inline text-ink-muted">/</span>
              <span className="truncate font-semibold text-ink">{activeNav?.label}</span>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex items-center gap-2.5 rounded-control border border-line bg-canvas px-3 py-1.5 text-xs text-ink-muted hover:border-line-strong hover:text-ink transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search people or pages</span>
              <kbd className="rounded-[4px] bg-surface border border-line px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary">⌘K</kbd>
            </button>
            <button
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette"
              className="sm:hidden rounded-control p-2 text-ink-secondary hover:bg-surface-muted"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              onClick={() => switchRole(role === 'hr' ? 'employee' : 'hr')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-control border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink hover:border-line-strong transition-colors whitespace-nowrap"
            >
              <Repeat className="h-3.5 w-3.5 text-evergreen dark:text-marigold" />
              <span>{role === 'hr' ? 'HR view' : 'Employee view'}</span>
            </button>

            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-control p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <NotificationsPanel />
          </div>
        </header>

        {/* Page Container */}
        <main className={cn('flex-1 w-full mx-auto', activeRoute === 'chat' ? 'p-0' : 'px-4 py-6 sm:px-6 lg:px-8 pb-24 lg:pb-10 max-w-[1380px]')}>
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-surface px-1 py-1.5 flex items-center justify-around">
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
                'relative flex flex-col items-center gap-0.5 rounded-control px-2.5 py-1 text-[11px] font-medium transition-colors min-w-0',
                active ? 'text-evergreen dark:text-marigold' : 'text-ink-muted'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-[64px]">{item.shortLabel ?? item.label.split(' ')[0]}</span>
              {item.badge && (
                <span className="absolute right-2 top-0.5 h-2 w-2 rounded-full bg-marigold ring-2 ring-surface" />
              )}
            </button>
          );
        })}
      </nav>

      <CommandPalette navItems={navItems} />
    </div>
  );
};
