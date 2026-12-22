import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  CalendarClock,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  Clock,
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
  icon: React.FC<{ className?: string }>;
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
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'employees', label: 'Employees', icon: Users },
        { id: 'attendance', label: 'Attendance', icon: CalendarClock },
        { id: 'leave', label: 'Leave', icon: CalendarOff, badge: pendingLeaves || undefined },
        { id: 'recruitment', label: 'Recruitment', icon: Briefcase },
        { id: 'onboarding', label: 'Onboarding', icon: UserPlus },
        { id: 'payroll', label: 'Payroll', icon: Wallet, badge: pendingExpenses || undefined },
        { id: 'performance', label: 'Performance', icon: Award },
        { id: 'training', label: 'Training', icon: GraduationCap },
        { id: 'chat', label: 'Community chat', icon: MessageSquare, badge: unreadChat || undefined },
        { id: 'policies', label: 'Policies', icon: FileText },
        { id: 'operations', label: 'Operations', icon: Settings, badge: openTickets || undefined },
      ];
    }
    return [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'my-attendance', label: 'My attendance', icon: Clock },
      { id: 'my-leave', label: 'My leave', icon: CalendarOff, badge: myPendingLeaves || undefined },
      { id: 'my-payroll', label: 'Payslips', icon: CreditCard },
      { id: 'my-expenses', label: 'Expenses', icon: Receipt },
      { id: 'my-performance', label: 'Goals', icon: Award },
      { id: 'my-training', label: 'Learning', icon: GraduationCap },
      { id: 'chat', label: 'Community chat', icon: MessageSquare, badge: unreadChat || undefined },
      { id: 'my-tickets', label: 'Helpdesk', icon: LifeBuoy },
      { id: 'policies', label: 'Policies', icon: FileText },
      { id: 'my-profile', label: 'Profile', icon: UserCircle2 },
    ];
  }, [role, pendingLeaves, pendingExpenses, openTickets, unreadChat, myPendingLeaves]);
}

const BrandMark: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <span className="flex items-center gap-2.5 min-w-0">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-accent text-white text-sm font-bold">
      P
    </span>
    {!compact && <span className="text-[15px] font-bold text-ink truncate">PeopleHub</span>}
  </span>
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

  const homeRoute = role === 'hr' ? 'overview' : 'home';

  const handleNav = (id: string) => {
    setActiveRoute(id);
    setMobileMenuOpen(false);
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-canvas text-ink flex w-full overflow-x-hidden">
      {/* Flat Clean Desktop Sidebar — profile always pinned at bottom on laptop heights */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-sidebar transition-[width] duration-150 z-30',
          sidebarCollapsed ? 'w-[72px]' : 'w-[228px]'
        )}
      >
        {/* Logo links to Home dashboard */}
        <div className="flex h-16 items-center justify-between px-4 shrink-0">
          <a
            href={`#/${homeRoute}`}
            onClick={(e) => { e.preventDefault(); handleNav(homeRoute); }}
            aria-label="Go to home dashboard"
            className="overflow-hidden"
          >
            <BrandMark compact={sidebarCollapsed} />
          </a>
          {!sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="rounded-control p-1 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Scrollable flat nav */}
        <nav aria-label="Main navigation" className="flex-1 min-h-0 overflow-y-auto px-3 py-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <a
                key={item.id}
                href={`#/${item.id}`}
                onClick={(e) => { e.preventDefault(); handleNav(item.id); }}
                title={sidebarCollapsed ? item.label : undefined}
                className={cn(
                  'w-full flex items-center gap-2.5 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-150',
                  active
                    ? 'bg-accent-soft text-accent-text'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink',
                  sidebarCollapsed && 'justify-center px-0'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && (
                  <>
                    <span className="truncate flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="text-xs font-semibold tabular-nums text-ink-muted">{item.badge}</span>
                    )}
                  </>
                )}
              </a>
            );
          })}
        </nav>

        {/* Pinned bottom profile */}
        <div className="shrink-0 p-3 space-y-2 bg-sidebar">
          {sidebarCollapsed ? (
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="w-full flex items-center justify-center rounded-control p-2 text-ink-muted hover:bg-surface-muted hover:text-ink"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => switchRole(role === 'hr' ? 'employee' : 'hr')}
              className="w-full flex items-center justify-center gap-2 rounded-control bg-surface-muted px-3 py-2 text-xs font-medium text-ink hover:bg-line transition-colors"
            >
              <Repeat className="h-3.5 w-3.5 shrink-0" />
              <span>Switch to {role === 'hr' ? 'Employee' : 'HR'}</span>
            </button>
          )}

          <div className={cn('flex items-center gap-2.5 px-1 py-1', sidebarCollapsed && 'justify-center px-0')}>
            <a
              href={`#/${role === 'hr' ? 'employees' : 'my-profile'}`}
              onClick={(e) => { e.preventDefault(); handleNav(role === 'hr' ? 'employees' : 'my-profile'); }}
              className="shrink-0"
              aria-label="View profile"
            >
              <Avatar firstName={currentUser.firstName} lastName={currentUser.lastName} size="sm" status="online" />
            </a>
            {!sidebarCollapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink">{currentUser.firstName} {currentUser.lastName}</p>
                  <p className="truncate text-xs text-ink-muted">{role === 'hr' ? 'HR Admin' : 'Employee'}</p>
                </div>
                <button
                  onClick={logout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="rounded-control p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-black/45" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex w-[272px] max-w-[85vw] flex-col bg-surface h-full">
            <div className="flex h-16 items-center justify-between px-4 shrink-0">
              <a
                href={`#/${homeRoute}`}
                onClick={(e) => { e.preventDefault(); handleNav(homeRoute); }}
              >
                <BrandMark />
              </a>
              <button onClick={() => setMobileMenuOpen(false)} aria-label="Close menu" className="rounded-control p-2 text-ink-secondary hover:bg-surface-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="flex-1 min-h-0 overflow-y-auto px-3 py-2 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeRoute === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#/${item.id}`}
                    onClick={(e) => { e.preventDefault(); handleNav(item.id); }}
                    className={cn(
                      'w-full flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium',
                      active ? 'bg-accent-soft text-accent-text' : 'text-ink-secondary hover:bg-surface-muted'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && <span className="text-xs font-semibold tabular-nums text-ink-muted">{item.badge}</span>}
                  </a>
                );
              })}
            </nav>
            <div className="shrink-0 p-4 space-y-2 bg-surface-muted">
              <button
                onClick={() => { switchRole(role === 'hr' ? 'employee' : 'hr'); setMobileMenuOpen(false); }}
                className="w-full flex items-center justify-center gap-2 rounded-control bg-surface px-3 py-2 text-xs font-medium text-ink"
              >
                <Repeat className="h-3.5 w-3.5" /> Switch to {role === 'hr' ? 'Employee' : 'HR'}
              </button>
              <button
                onClick={() => { setMobileMenuOpen(false); logout(); }}
                className="w-full flex items-center justify-center gap-2 rounded-control px-3 py-2 text-xs font-medium text-danger-text"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean flat top bar — NO breadcrumbs, NO box shadow, NO bordered box */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 bg-canvas px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden rounded-control p-2 -ml-2 text-ink-secondary hover:bg-surface-muted hover:text-ink"
            >
              <Menu className="h-5 w-5" />
            </button>
            <a
              href={`#/${homeRoute}`}
              onClick={(e) => { e.preventDefault(); handleNav(homeRoute); }}
              className="lg:hidden"
              aria-label="Go to home dashboard"
            >
              <BrandMark />
            </a>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex items-center gap-2 rounded-control bg-surface px-3 py-1.5 text-sm text-ink-muted hover:text-ink transition-colors"
              aria-label="Search pages and people"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </button>
            <button
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="sm:hidden rounded-control p-2 text-ink-secondary hover:bg-surface-muted"
            >
              <Search className="h-4 w-4" />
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

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 min-w-0">
          {children}
        </main>

        {/* Clean footer with real working links and automatic copyright year */}
        <footer className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-ink-muted">
          <p>© {currentYear} PeopleHub</p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={`#/${homeRoute}`}
              onClick={(e) => { e.preventDefault(); handleNav(homeRoute); }}
              className="hover:text-ink transition-colors"
            >
              Dashboard
            </a>
            <a
              href="#/policies"
              onClick={(e) => { e.preventDefault(); handleNav('policies'); }}
              className="hover:text-ink transition-colors"
            >
              Policies
            </a>
            <a
              href={`#/${role === 'hr' ? 'operations' : 'my-tickets'}`}
              onClick={(e) => { e.preventDefault(); handleNav(role === 'hr' ? 'operations' : 'my-tickets'); }}
              className="hover:text-ink transition-colors"
            >
              Helpdesk
            </a>
            <a
              href="#/chat"
              onClick={(e) => { e.preventDefault(); handleNav('chat'); }}
              className="hover:text-ink transition-colors"
            >
              Community chat
            </a>
          </div>
        </footer>
      </div>

      <CommandPalette navItems={navItems} />
    </div>
  );
};
