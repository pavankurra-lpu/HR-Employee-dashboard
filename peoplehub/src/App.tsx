import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AppStoreProvider, useAppStore } from './store/AppStore';
import { AppShell } from './components/layout/AppShell';
import { ToastViewport } from './components/ui/Toast';
import { CelebrationBurst } from './components/ui/Primitives';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoginPage } from './pages/LoginPage';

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

const RouterView: React.FC = () => {
  const { isAuthenticated, role, activeRoute, celebrationTrigger, celebrationMessage, clearCelebration } = useAppStore();

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <ToastViewport />
      </>
    );
  }

  const renderPage = () => {
    if (activeRoute === 'chat') return <ChatPage />;

    if (role === 'hr') {
      switch (activeRoute) {
        case 'employees':
          return <EmployeesPage />;
        case 'attendance':
          return <AttendancePage />;
        case 'leave':
          return <LeavePage />;
        case 'recruitment':
          return <RecruitmentPage />;
        case 'onboarding':
          return <OnboardingPage />;
        case 'payroll':
          return <PayrollPage />;
        case 'performance':
          return <PerformancePage />;
        case 'training':
          return <TrainingPage />;
        case 'operations':
          return <OperationsPage />;
        case 'overview':
        default:
          return <OverviewPage />;
      }
    }

    switch (activeRoute) {
      case 'my-attendance':
        return <MyAttendancePage />;
      case 'my-leave':
        return <MyLeavePage />;
      case 'my-payroll':
        return <MyPayrollPage />;
      case 'my-expenses':
        return <MyExpensesPage />;
      case 'my-tickets':
        return <MyTicketsPage />;
      case 'my-performance':
        return <MyPerformancePage />;
      case 'my-training':
        return <MyTrainingPage />;
      case 'my-profile':
        return <MyProfilePage />;
      case 'home':
      default:
        return <EmployeeHomePage />;
    }
  };

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={`${role}-${activeRoute}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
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
