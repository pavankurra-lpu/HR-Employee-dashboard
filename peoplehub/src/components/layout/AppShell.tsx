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
  group: 'Home' | 'People' | 'Time' | 'Pay' | 'Growth' | 'Connect';
  badge?: number;
}

const GROUP_ORDER: NavItem['group'][] = ['Home', 'People', 'Time', 'Pay', 'Growth', 'Connect'];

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
        { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard, group: 'Home' },
        { id: 'employees', label: 'Employees', shortLabel: 'People', icon: Users, group: 'People' },
        { id: 'recruitment', label: 'Recruitment', icon: Briefcase, group: 'People' },
        { id: 'onboarding', label: 'Onboarding & exit', icon: UserPlus, group: 'People' },
        { id: 'attendance', label: 'Attendance & shifts', icon: CalendarClock, group: 'Time' },
        { id: 'leave', label: 'Leave', shortLabel: 'Leave', icon: CalendarOff, group: 'Time', badge: pendingLeaves || undefined },
        { id: 'payroll', label: 'Payroll', icon: Wallet, group: 'Pay', badge: pendingExpenses || undefined },
        { id: 'performance', label: 'Performance', icon: Award, group: 'Growth' },
        { id: 'training', label: 'Training', icon: GraduationCap, group: 'Growth' },
        { id: 'chat', label: 'Community chat', shortLabel: 'Chat', icon: MessageSquare, group: 'Connect', badge: unreadChat || undefined },
        { id: 'operations', label: 'Operations', shortLabel: 'Ops', icon: Settings, group: 'Connect', badge: openTickets || undefined },
      ];
    }
    return [
      { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home, group: 'Home' },
      { id: 'my-profile', label: 'Profile & docs', shortLabel: 'Profile', icon: UserCircle2, group: 'People' },
      { id: 'my-attendance', label: 'My attendance', icon: Clock, group: 'Time' },
      { id: 'my-leave', label: 'My leave', shortLabel: 'Leave', icon: CalendarOff, group: 'Time', badge: myPendingLeaves || undefined },
      { id: 'my-payroll', label: 'Payslips', shortLabel: 'Pay', icon: CreditCard, group: 'Pay' },
      { id: 'my-expenses', label: 'Expenses', icon: Receipt, group: 'Pay' },
      { id: 'my-performance', label: 'Goals & feedback', icon: Award, group: 'Growth' },
      { id: 'my-training', label: 'Learning', icon: GraduationCap, group: 'Growth' },
      { id: 'chat', label: 'Community chat', shortLabel: 'Chat', icon: MessageSquare, group: 'Connect', badge: unreadChat || undefined },
      { id: 'my-tickets', label: 'HR helpdesk', icon: LifeBuoy, group: 'Connect' },
    ];
  }, [role, pendingLeaves, pendingExpenses, openTickets, unreadChat, myPendingLeaves]);
}

const BrandMark: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div className="flex items-center gap-2.5 min-w-0">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-apricot to-orchid text-[#1C1224] font-display text-sm font-extrabold">
      P
    </div>
    {!compact && (
      <span className="font-display text-[15px] font-bold tracking-tight text-white truncate">PeopleHub</span>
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

  const grouped = useMemo(
    () => GROUP_ORDER.map((group) => ({ group, items: navItems.filter((i) => i.group === group) })).filter((g) => g.items.length > 0),
    [navItems]
  );

  const mobileBottomNav = role === 'hr'
    ? ['overview', 'employees', 'leave', 'chat', 'operations']
    : ['home', 'my-leave', 'my-payroll', 'chat', 'my-profile'];

  const handleNav = (id: string) => {
    setActiveRoute(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen textured-canvas text-ink flex">
      {/* Floating Dark Plum Sidebar — fixed viewport height so profile is NEVER cut off on laptop screens */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 sticky top-3 h-[calc(100vh-1.5rem)] ml-3 my-3 rounded-[20px] bg-plum text-[#F4EFF8] border border-white/10 shadow-drawer transition-[width] duration-200 z-30 overflow-hidden',
          sidebarCollapsed ? 'w-[72px]' : 'w-[238px]'
        )}
      >
        {/* Subtle aurora glow inside top of sidebar */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-12 -left-10 h-40 w-40 rounded-full bg-orchid/25 blur-[60px]" />

        {/* Header */}
        <div className="relative z-10 flex h-13 py-3 items-center justify-between px-3.5 border-b border-white/10 shrink-0">
          <button onClick={() => handleNav(role === 'hr' ? 'overview' : 'home')} className="overflow-hidden">
            <BrandMark compact={sidebarCollapsed} />
          </button>
          {!sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="rounded-[8px] p-1 text-[#A494B5] hover:bg-white/10 hover:text-white transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Scrollable compact nav region */}
        <nav className="relative z-10 flex-1 min-h-0 overflow-y-auto px-2.5 py-2.5 space-y-3">
          {grouped.map(({ group, items }) => (
            <div key={group}>
              {!sidebarCollapsed && (
                <div className="px-2.5 mb-1 text-[10px] font-semibold text-[#9684AA]">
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
                        'relative w-full flex items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-[13px] font-medium transition-colors duration-150',
                        active ? 'text-white' : 'text-[#CBC0D6] hover:bg-white/[0.06] hover:text-white',
                        sidebarCollapsed && 'justify-center px-0'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="floating-sidebar-active"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute inset-0 rounded-[10px] bg-gradient-to-r from-orchid/30 to-apricot/15 border border-white/12"
                        />
                      )}
                      <Icon className={cn('relative z-10 h-4 w-4 shrink-0', active ? 'text-apricot' : 'text-[#9F8FB1]')} />
                      {!sidebarCollapsed && (
                        <>
                          <span className="relative z-10 truncate flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <span className="relative z-10 rounded-full bg-apricot px-1.5 py-0.5 text-[10px] font-bold text-[#1C1224] leading-none tabular-nums">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                      {sidebarCollapsed && item.badge && (
                        <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-apricot" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Pinned bottom profile footer — ALWAYS visible even on 720px laptops */}
        <div className="relative z-10 shrink-0 border-t border-white/10 bg-[#160D1E] p-2.5 space-y-1.5">
          {sidebarCollapsed ? (
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="w-full flex items-center justify-center rounded-[8px] p-1.5 text-[#A494B5] hover:bg-white/10 hover:text-white"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => switchRole(role === 'hr' ? 'employee' : 'hr')}
              className="w-full flex items-center justify-center gap-1.5 rounded-[8px] border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-semibold text-[#E8DFEF] hover:bg-white/10 transition-colors"
            >
              <Repeat className="h-3 w-3 text-apricot shrink-0" />
              Switch to {role === 'hr' ? 'Employee' : 'HR Admin'}
            </button>
          )}

          <div className={cn('flex items-center gap-2.5 px-1 pt-0.5', sidebarCollapsed && 'justify-center px-0')}>
            <Avatar firstName={currentUser.firstName} lastName={currentUser.lastName} color={currentUser.avatarColor} size="sm" status="online" />
            {!sidebarCollapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white leading-tight">{currentUser.firstName} {currentUser.lastName}</p>
                  <p className="truncate text-[10px] text-[#A494B5]">{role === 'hr' ? 'HR Admin' : 'Employee'}</p>
                </div>
                <button
                  onClick={logout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="rounded-[8px] p-1.5 text-[#A494B5] hover:bg-urgent/20 hover:text-[#FF9DA6] transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-[#110B17]/65 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="relative z-10 flex w-[268px] max-w-[82vw] flex-col bg-plum text-white h-full shadow-drawer"
          >
            <div className="flex h-14 items-center justify-between px-4 border-b border-white/10 shrink-0">
              <BrandMark />
              <button onClick={() => setMobileMenuOpen(false)} aria-label="Close menu" className="rounded-control p-1.5 text-[#A494B5] hover:bg-white/10 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-4">
              {grouped.map(({ group, items }) => (
                <div key={group}>
                  <div className="px-2.5 mb-1 text-[10px] font-semibold text-[#9684AA]">{group}</div>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = activeRoute === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleNav(item.id)}
                          className={cn(
                            'w-full flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm font-medium',
                            active ? 'bg-orchid/25 text-white' : 'text-[#CBC0D6] hover:bg-white/[0.06]'
                          )}
                        >
                          <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-apricot' : 'text-[#9F8FB1]')} />
                          <span className="flex-1 text-left">{item.label}</span>
                          {item.badge && <span className="rounded-full bg-apricot px-1.5 py-0.5 text-[10px] font-bold text-[#1C1224]">{item.badge}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="shrink-0 border-t border-white/10 p-3 space-y-2">
              <button onClick={() => { switchRole(role === 'hr' ? 'employee' : 'hr'); setMobileMenuOpen(false); }} className="w-full flex items-center justify-center gap-2 rounded-control border border-white/12 bg-white/[0.05] px-3 py-2 text-xs font-semibold">
                <Repeat className="h-3.5 w-3.5 text-apricot" /> Switch to {role === 'hr' ? 'Employee' : 'HR Admin'}
              </button>
              <button onClick={logout} className="w-full flex items-center justify-center gap-2 rounded-control px-3 py-2 text-xs font-semibold text-[#FF9DA6] hover:bg-white/5">
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Floating Glass Top Bar */}
        <header className="sticky top-3 z-20 mx-3 lg:mx-6 mt-3 flex h-13 py-2.5 items-center justify-between gap-3 rounded-[16px] glass-surface px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button onClick={() => setMobileMenuOpen(true)} aria-label="Open menu" className="lg:hidden rounded-control p-1.5 text-ink-secondary hover:bg-surface-muted hover:text-ink">
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <span className="hidden sm:inline text-ink-muted">{activeNav?.group}</span>
              <span className="hidden sm:inline text-ink-muted">/</span>
              <span className="truncate font-display font-bold text-ink">{activeNav?.label}</span>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex items-center gap-2 rounded-control border border-line bg-surface/65 px-3 py-1.5 text-xs text-ink-muted hover:border-orchid/40 hover:text-ink transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search or jump</span>
              <kbd className="rounded-[5px] bg-surface-muted border border-line px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary">⌘K</kbd>
            </button>
            <button onClick={() => setCommandOpen(true)} aria-label="Search" className="sm:hidden rounded-control p-2 text-ink-secondary hover:bg-surface-muted">
              <Search className="h-4 w-4" />
            </button>

            <button
              onClick={() => switchRole(role === 'hr' ? 'employee' : 'hr')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-control border border-line bg-surface/65 px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink hover:border-orchid/40 transition-colors whitespace-nowrap"
            >
              <Repeat className="h-3.5 w-3.5 text-orchid" />
              <span>{role === 'hr' ? 'HR view' : 'Employee view'}</span>
            </button>

            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-control p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-apricot" /> : <Moon className="h-4 w-4 text-orchid" />}
            </button>

            <NotificationsPanel />
          </div>
        </header>

        <main className={cn('flex-1 w-full mx-auto', activeRoute === 'chat' ? 'px-0 pt-3' : 'px-3 py-5 sm:px-6 lg:px-6 pb-24 lg:pb-10 max-w-[1400px]')}>
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-line glass-surface rounded-none px-1 py-1.5 flex items-center justify-around">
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
                'relative flex flex-col items-center gap-0.5 rounded-control px-2.5 py-1 text-[11px] font-semibold transition-colors',
                active ? 'text-orchid' : 'text-ink-muted'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.shortLabel ?? item.label.split(' ')[0]}</span>
              {item.badge && <span className="absolute right-2 top-0.5 h-2 w-2 rounded-full bg-apricot ring-2 ring-surface" />}
            </button>
          );
        })}
      </nav>

      <CommandPalette navItems={navItems} />
    </div>
  );
};
