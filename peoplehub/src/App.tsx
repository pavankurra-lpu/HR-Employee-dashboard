import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppStoreProvider, useAppStore } from './store/AppStore';
import { AppShell } from './components/layout/AppShell';
import { ToastViewport } from './components/ui/Toast';
import { CelebrationBurst } from './components/ui/Primitives';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { VALID_EMPLOYEE_ROUTES, VALID_HR_ROUTES, applyPageMeta } from './utils/seo';

// HR Pages
import { OverviewPage } from './pages/hr/OverviewPage';
import { EmployeesPage } from './pages/hr/EmployeesPage';
import { AttendancePage } from './pages/hr/AttendancePage';
import { LeavePage } from './pages/hr/LeavePage';
import { RecruitmentPage } from './pages/hr/RecruitmentPage';
import { OnboardingPage } from './pages/hr/OnboardingPage';
import { PayrollPage } from './pages/hr/PayrollPage';
import { PerformancePage } from './pages/hr/PerformancePage';
import { TrainingPage } from './pages/hr/TrainingPage';
import { OperationsPage } from './pages/hr/OperationsPage';

// Employee Pages
import { EmployeeHomePage } from './pages/employee/EmployeeHomePage';
import { MyAttendancePage } from './pages/employee/MyAttendancePage';
import { MyLeavePage } from './pages/employee/MyLeavePage';
import { MyPayrollPage } from './pages/employee/MyPayrollPage';
import { MyExpensesPage } from './pages/employee/MyExpensesPage';
import { MyTicketsPage } from './pages/employee/MyTicketsPage';
import { MyPerformancePage } from './pages/employee/MyPerformancePage';
import { MyTrainingPage } from './pages/employee/MyTrainingPage';
import { MyProfilePage } from './pages/employee/MyProfilePage';

// Shared
import { ChatPage } from './pages/shared/ChatPage';
import { PoliciesPage } from './pages/shared/PoliciesPage';

const RouterView: React.FC = () => {
  const {
    isAuthenticated,
    role,
    activeRoute,
    setActiveRoute,
    celebrationTrigger,
    celebrationMessage,
    clearCelebration,
  } = useAppStore();

  const [isNotFound, setIsNotFound] = useState(false);

  // Listen for real URL hash changes (direct visits, browser back/forward, 404 testing)
  useEffect(() => {
    const syncFromHash = () => {
      const raw = window.location.hash.replace(/^#\/?/, '').trim();
      if (!raw || raw === 'login') {
        setIsNotFound(false);
        return;
      }
      if (!isAuthenticated) {
        setIsNotFound(raw !== 'login');
        return;
      }
      const valid = role === 'hr' ? VALID_HR_ROUTES : VALID_EMPLOYEE_ROUTES;
      if (valid.includes(raw)) {
        setIsNotFound(false);
        setActiveRoute(raw);
      } else {
        setIsNotFound(true);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
    // Run on mount and hashchange only; login/logout/switchRole update hash synchronously
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, role]);

  // Clear 404 automatically whenever route changes validly via in-app navigation
  useEffect(() => {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    const valid = role === 'hr' ? VALID_HR_ROUTES : VALID_EMPLOYEE_ROUTES;
    if (!isAuthenticated) {
      if (!raw || raw === 'login') {
        setIsNotFound(false);
        applyPageMeta('login');
      } else {
        setIsNotFound(true);
        applyPageMeta('not-found');
      }
      return;
    }
    if (!raw || valid.includes(raw)) {
      setIsNotFound(false);
      applyPageMeta(activeRoute);
    } else {
      setIsNotFound(true);
      applyPageMeta('not-found');
    }
  }, [isAuthenticated, role, activeRoute]);

  if (!isAuthenticated) {
    if (isNotFound) {
      return (
        <div className="min-h-screen bg-canvas text-ink">
          <NotFoundPage />
          <ToastViewport />
        </div>
      );
    }
    return (
      <>
        <LoginPage />
        <ToastViewport />
      </>
    );
  }

  const renderPage = () => {
    if (isNotFound) return <NotFoundPage />;
    if (activeRoute === 'chat') return <ChatPage />;
    if (activeRoute === 'policies') return <PoliciesPage />;

    if (role === 'hr') {
      switch (activeRoute) {
        case 'employees': return <EmployeesPage />;
        case 'attendance': return <AttendancePage />;
        case 'leave': return <LeavePage />;
        case 'recruitment': return <RecruitmentPage />;
        case 'onboarding': return <OnboardingPage />;
        case 'payroll': return <PayrollPage />;
        case 'performance': return <PerformancePage />;
        case 'training': return <TrainingPage />;
        case 'operations': return <OperationsPage />;
        case 'overview': return <OverviewPage />;
        default: return <NotFoundPage />;
      }
    }

    switch (activeRoute) {
      case 'my-attendance': return <MyAttendancePage />;
      case 'my-leave': return <MyLeavePage />;
      case 'my-payroll': return <MyPayrollPage />;
      case 'my-expenses': return <MyExpensesPage />;
      case 'my-tickets': return <MyTicketsPage />;
      case 'my-performance': return <MyPerformancePage />;
      case 'my-training': return <MyTrainingPage />;
      case 'my-profile': return <MyProfilePage />;
      case 'home': return <EmployeeHomePage />;
      default: return <NotFoundPage />;
    }
  };

  return (
    <AppShell>
      {renderPage()}
      <ToastViewport />
      <CelebrationBurst trigger={celebrationTrigger} message={celebrationMessage} onDone={clearCelebration} />
    </AppShell>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppStoreProvider>
          <RouterView />
        </AppStoreProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
