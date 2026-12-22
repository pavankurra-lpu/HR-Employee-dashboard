import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityItem,
  ActiveClockSession,
  Announcement,
  AttendanceRecord,
  Candidate,
  CandidateStage,
  ChatAttachment,
  ChatChannel,
  ChatMessage,
  ChatPoll,
  ChecklistTask,
  CompanySettings,
  Course,
  Department,
  Employee,
  EmployeeDocument,
  Enrollment,
  ExpenseClaim,
  FeedbackItem,
  Goal,
  Holiday,
  JobPosting,
  LeaveRequest,
  NotificationItem,
  PayrollRun,
  Payslip,
  PerformanceReview,
  PolicyDoc,
  RequestStatus,
  ReviewCycle,
  Role,
  Shift,
  Ticket,
  ToastItem,
} from '../types';
import {
  ANNOUNCEMENTS,
  ATTENDANCE_RECORDS,
  CANDIDATES,
  CHAT_CHANNELS,
  CHAT_MESSAGES,
  CHECKLIST_TASKS,
  COURSES,
  DEPARTMENTS,
  EMPLOYEES,
  ENROLLMENTS,
  EXPENSE_CLAIMS,
  FEEDBACK_ITEMS,
  GOALS,
  HOLIDAYS,
  INITIAL_ACTIVITIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  JOB_POSTINGS,
  LEAVE_REQUESTS,
  PAYROLL_RUNS,
  PAYSLIPS,
  PERFORMANCE_REVIEWS,
  POLICY_DOCS,
  REVIEW_CYCLES,
  SHIFTS,
  SIMULATED_REPLIES,
  TICKETS,
} from '../data/seed';
import { TODAY, daysBetween, uid } from '../utils/helpers';

export const DEMO_HR_ID = 'emp-01'; // Maya Patel - VP of People Operations
export const DEMO_EMPLOYEE_ID = 'emp-07'; // Aarav Sharma - Senior Frontend Engineer

interface AppStoreState {
  // Auth & UI
  isAuthenticated: boolean;
  role: Role;
  currentUserId: string;
  theme: 'light' | 'dark';
  activeRoute: string;
  sidebarCollapsed: boolean;
  commandOpen: boolean;
  celebrationTrigger: number;
  celebrationMessage: string | null;

  // Domain Data
  departments: Department[];
  employees: Employee[];
  shifts: Shift[];
  holidays: Holiday[];
  attendance: AttendanceRecord[];
  activeClock: ActiveClockSession | null;
  leaveRequests: LeaveRequest[];
  jobs: JobPosting[];
  candidates: Candidate[];
  checklistTasks: ChecklistTask[];
  payrollRuns: PayrollRun[];
  payslips: Payslip[];
  expenses: ExpenseClaim[];
  reviewCycles: ReviewCycle[];
  goals: Goal[];
  reviews: PerformanceReview[];
  feedback: FeedbackItem[];
  courses: Course[];
  enrollments: Enrollment[];
  tickets: Ticket[];
  announcements: Announcement[];
  policies: PolicyDoc[];
  channels: ChatChannel[];
  messages: ChatMessage[];
  typingChannelId: string | null;
  typingUserName: string | null;
  activities: ActivityItem[];
  notifications: NotificationItem[];
  settings: CompanySettings;
  toasts: ToastItem[];
}

interface AppStoreContextValue extends AppStoreState {
  currentUser: Employee;
  getEmployee: (id: string | null | undefined) => Employee | undefined;
  login: (role: Role, employeeId?: string) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
  setActiveRoute: (route: string) => void;
  setSidebarCollapsed: (v: boolean) => void;
  setCommandOpen: (v: boolean) => void;
  toggleTheme: () => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  triggerCelebration: (message: string) => void;
  clearCelebration: () => void;
  resetDemoData: () => void;

  // Clock in/out
  clockIn: () => void;
  clockOut: () => void;

  // Employees
  addEmployee: (data: Omit<Employee, 'id' | 'code' | 'documents' | 'history' | 'assets'>) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  deactivateEmployee: (id: string) => void;
  addEmployeeDocument: (employeeId: string, doc: Omit<EmployeeDocument, 'id' | 'uploadedAt'>) => void;

  // Attendance & Holidays
  addHoliday: (holiday: Omit<Holiday, 'id'>) => void;
  assignShift: (employeeId: string, shiftId: string) => void;

  // Leave
  submitLeaveRequest: (data: { type: LeaveRequest['type']; startDate: string; endDate: string; reason: string }) => void;
  reviewLeaveRequest: (id: string, status: Exclude<RequestStatus, 'pending'>, comment: string) => void;

  // Recruitment
  addJobPosting: (job: Omit<JobPosting, 'id' | 'postedAt'>) => void;
  updateJobStatus: (id: string, status: JobPosting['status']) => void;
  addCandidate: (cand: Omit<Candidate, 'id' | 'appliedAt'>) => void;
  moveCandidateStage: (id: string, stage: CandidateStage) => void;
  updateCandidate: (id: string, patch: Partial<Candidate>) => void;

  // Onboarding/Offboarding
  toggleChecklistTask: (id: string) => void;
  addChecklistTask: (task: Omit<ChecklistTask, 'id' | 'completed'>) => void;
  deleteChecklistTask: (id: string) => void;

  // Payroll & Expenses
  advancePayrollRun: (id: string, status: PayrollRun['status']) => void;
  submitExpense: (data: Omit<ExpenseClaim, 'id' | 'employeeId' | 'status' | 'submittedAt'>) => void;
  reviewExpense: (id: string, status: Exclude<RequestStatus, 'pending'>, comment: string) => void;

  // Performance
  addGoal: (data: Omit<Goal, 'id'>) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  deleteGoal: (id: string) => void;
  addFeedback: (data: Omit<FeedbackItem, 'id' | 'fromId' | 'createdAt'>) => void;
  submitReview: (data: Omit<PerformanceReview, 'id' | 'reviewerId' | 'submittedAt'>) => void;

  // Training
  addCourse: (course: Omit<Course, 'id'>) => void;
  enrollInCourse: (courseId: string, employeeId?: string) => void;
  updateEnrollmentProgress: (enrollmentId: string, progress: number) => void;

  // Tickets
  createTicket: (data: { subject: string; category: Ticket['category']; priority: Ticket['priority']; description: string }) => void;
  replyToTicket: (ticketId: string, message: string) => void;
  updateTicketStatus: (ticketId: string, status: Ticket['status']) => void;

  // Announcements & Policies
  addAnnouncement: (data: Omit<Announcement, 'id' | 'authorId' | 'createdAt' | 'acknowledgedBy'>) => void;
  toggleAcknowledgeAnnouncement: (id: string) => void;
  deleteAnnouncement: (id: string) => void;

  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<CompanySettings>) => void;
  togglePermission: (moduleName: string, roleKey: 'hrAdmin' | 'employee', perm: 'view' | 'create' | 'edit' | 'delete' | 'approve') => void;

  // Chat
  markChannelRead: (channelId: string) => void;
  sendChatMessage: (channelId: string, text: string, options?: { attachments?: ChatAttachment[]; poll?: ChatPoll }) => void;
  toggleReaction: (messageId: string, emoji: string) => void;
  votePoll: (messageId: string, optionId: string) => void;
  addThreadReply: (messageId: string, text: string) => void;
  togglePinMessage: (messageId: string) => void;
  deleteChatMessage: (messageId: string) => void;
  createDirectMessage: (targetEmployeeId: string) => string;
}

const STORAGE_KEY = 'peoplehub_store_v3';

function createInitialState(): Omit<AppStoreState, 'toasts' | 'commandOpen' | 'typingChannelId' | 'typingUserName' | 'celebrationTrigger' | 'celebrationMessage'> {
  return {
    isAuthenticated: false,
    role: 'hr',
    currentUserId: DEMO_HR_ID,
    theme: 'light',
    activeRoute: 'overview',
    sidebarCollapsed: false,
    departments: DEPARTMENTS,
    employees: EMPLOYEES,
    shifts: SHIFTS,
    holidays: HOLIDAYS,
    attendance: ATTENDANCE_RECORDS,
    activeClock: null,
    leaveRequests: LEAVE_REQUESTS,
    jobs: JOB_POSTINGS,
    candidates: CANDIDATES,
    checklistTasks: CHECKLIST_TASKS,
    payrollRuns: PAYROLL_RUNS,
    payslips: PAYSLIPS,
    expenses: EXPENSE_CLAIMS,
    reviewCycles: REVIEW_CYCLES,
    goals: GOALS,
    reviews: PERFORMANCE_REVIEWS,
    feedback: FEEDBACK_ITEMS,
    courses: COURSES,
    enrollments: ENROLLMENTS,
    tickets: TICKETS,
    announcements: ANNOUNCEMENTS,
    policies: POLICY_DOCS,
    channels: CHAT_CHANNELS,
    messages: CHAT_MESSAGES,
    activities: INITIAL_ACTIVITIES,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return { ...createInitialState(), ...parsed };
  } catch {
    return createInitialState();
  }
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState(loadState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [commandOpen, setCommandOpen] = useState(false);
  const [typingChannelId, setTypingChannelId] = useState<string | null>(null);
  const [typingUserName, setTypingUserName] = useState<string | null>(null);
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  // Persist core state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Apply theme class to document element
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = uid('toast');
    const duration = toast.onAction ? 5500 : 3400;
    setToasts((prev) => [...prev.slice(-0), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const triggerCelebration = useCallback((message: string) => {
    setCelebrationMessage(message);
    setCelebrationTrigger((n) => n + 1);
  }, []);

  const clearCelebration = useCallback(() => {
    setCelebrationMessage(null);
  }, []);

  const getEmployee = useCallback(
    (id: string | null | undefined) => state.employees.find((e: Employee) => e.id === id),
    [state.employees]
  );

  const currentUser = useMemo(() => {
    return state.employees.find((e: Employee) => e.id === state.currentUserId) ?? state.employees[0];
  }, [state.employees, state.currentUserId]);

  const addActivity = useCallback((prev: typeof state, action: string, target: string, category: ActivityItem['category'], actorId?: string): ActivityItem[] => {
    return [
      {
        id: uid('act'),
        actorId: actorId ?? prev.currentUserId,
        action,
        target,
        category,
        createdAt: new Date().toISOString(),
      },
      ...prev.activities,
    ].slice(0, 40);
  }, []);

  const addNotif = useCallback((prev: typeof state, notif: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>): NotificationItem[] => {
    return [
      {
        ...notif,
        id: uid('not'),
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...prev.notifications,
    ].slice(0, 30);
  }, []);

  const login = useCallback((role: Role, employeeId?: string) => {
    const nextRoute = role === 'hr' ? 'overview' : 'home';
    window.history.replaceState(null, '', `#/${nextRoute}`);
    setState((prev: typeof state) => ({
      ...prev,
      isAuthenticated: true,
      role,
      currentUserId: employeeId ?? (role === 'hr' ? DEMO_HR_ID : DEMO_EMPLOYEE_ID),
      activeRoute: nextRoute,
    }));
  }, []);

  const logout = useCallback(() => {
    window.history.replaceState(null, '', '#/login');
    setState((prev: typeof state) => ({ ...prev, isAuthenticated: false }));
    pushToast({ title: 'Signed out', description: 'See you next time on PeopleHub', variant: 'info' });
  }, [pushToast]);

  const switchRole = useCallback((role: Role) => {
    const nextRoute = role === 'hr' ? 'overview' : 'home';
    window.history.replaceState(null, '', `#/${nextRoute}`);
    setState((prev: typeof state) => ({
      ...prev,
      role,
      currentUserId: role === 'hr' ? DEMO_HR_ID : DEMO_EMPLOYEE_ID,
      activeRoute: nextRoute,
    }));
    pushToast({
      title: `Switched to ${role === 'hr' ? 'HR Admin' : 'Employee'} view`,
      variant: 'info',
    });
  }, [pushToast]);

  const setActiveRoute = useCallback((route: string) => {
    window.history.replaceState(null, '', `#/${route}`);
    setState((prev: typeof state) => ({ ...prev, activeRoute: route }));
  }, []);

  const setSidebarCollapsed = useCallback((v: boolean) => {
    setState((prev: typeof state) => ({ ...prev, sidebarCollapsed: v }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev: typeof state) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...createInitialState(), isAuthenticated: true });
    pushToast({ title: 'Demo data reset', description: 'All records restored to defaults.', variant: 'info' });
  }, [pushToast]);

  // Clock in / out
  const clockIn = useCallback(() => {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 15);
    setState((prev: typeof state) => {
      const empId = prev.currentUserId;
      const emp = prev.employees.find((e: Employee) => e.id === empId);
      const existingIdx = prev.attendance.findIndex((a: AttendanceRecord) => a.employeeId === empId && a.date === TODAY);
      const updatedRecord: AttendanceRecord = {
        id: existingIdx >= 0 ? prev.attendance[existingIdx].id : uid('att'),
        employeeId: empId,
        date: TODAY,
        clockIn: hhmm,
        clockOut: null,
        status: isLate ? 'late' : 'present',
        workMode: emp?.workMode ?? 'Hybrid',
        hoursWorked: 0,
        note: isLate ? 'Clocked in after grace period' : 'Clocked in via portal',
      };
      const nextAttendance = existingIdx >= 0
        ? prev.attendance.map((a: AttendanceRecord, i: number) => (i === existingIdx ? updatedRecord : a))
        : [updatedRecord, ...prev.attendance];
      return {
        ...prev,
        activeClock: { employeeId: empId, startedAt: now.getTime(), date: TODAY },
        attendance: nextAttendance,
        activities: addActivity(prev, 'clocked in at', hhmm, 'employee'),
      };
    });
    pushToast({ title: 'Clocked in', description: `Session started at ${hhmm}. Have a productive day!`, variant: 'success' });
  }, [addActivity, pushToast]);

  const clockOut = useCallback(() => {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState((prev: typeof state) => {
      const session = prev.activeClock;
      const elapsedHrs = session ? Math.max(0.1, Number(((now.getTime() - session.startedAt) / 3600000).toFixed(2))) : 8.0;
      const empId = session?.employeeId ?? prev.currentUserId;
      const nextAttendance = prev.attendance.map((a: AttendanceRecord) =>
        a.employeeId === empId && a.date === TODAY
          ? { ...a, clockOut: hhmm, hoursWorked: Math.max(a.hoursWorked, elapsedHrs) }
          : a
      );
      return {
        ...prev,
        activeClock: null,
        attendance: nextAttendance,
        activities: addActivity(prev, 'clocked out at', hhmm, 'employee'),
      };
    });
    pushToast({ title: 'Clocked out', description: `Session saved at ${hhmm}. Enjoy your evening!`, variant: 'info' });
  }, [addActivity, pushToast]);

  // Employees
  const addEmployee = useCallback((data: Omit<Employee, 'id' | 'code' | 'documents' | 'history' | 'assets'>) => {
    const id = uid('emp');
    setState((prev: typeof state) => {
      const code = `PH-${String(101 + prev.employees.length).padStart(4, '0')}`;
      const emp: Employee = {
        ...data,
        id,
        code,
        documents: [],
        history: [{ id: uid('h'), date: data.joinDate, title: 'Added to PeopleHub', description: `Onboarded as ${data.roleTitle}.`, type: 'hire' }],
        assets: ['MacBook Pro 14"', 'Security Badge'],
      };
      return {
        ...prev,
        employees: [emp, ...prev.employees],
        activities: addActivity(prev, 'added new employee', `${data.firstName} ${data.lastName}`, 'employee'),
      };
    });
    pushToast({ title: 'Employee added', description: `${data.firstName} ${data.lastName} is now in the directory.`, variant: 'success' });
  }, [addActivity, pushToast]);

  const updateEmployee = useCallback((id: string, patch: Partial<Employee>) => {
    setState((prev: typeof state) => ({
      ...prev,
      employees: prev.employees.map((e: Employee) => (e.id === id ? { ...e, ...patch } : e)),
    }));
    pushToast({ title: 'Profile updated', description: 'Changes saved across both portals.', variant: 'success' });
  }, [pushToast]);

  const deactivateEmployee = useCallback((id: string) => {
    setState((prev: typeof state) => {
      const target = prev.employees.find((e: Employee) => e.id === id);
      return {
        ...prev,
        employees: prev.employees.map((e: Employee) => (e.id === id ? { ...e, status: 'inactive' as const, onlineStatus: 'offline' as const } : e)),
        activities: addActivity(prev, 'deactivated employee profile for', target ? `${target.firstName} ${target.lastName}` : id, 'employee'),
      };
    });
    pushToast({ title: 'Employee deactivated', description: 'Status updated to inactive.', variant: 'warning' });
  }, [addActivity, pushToast]);

  const addEmployeeDocument = useCallback((employeeId: string, doc: Omit<EmployeeDocument, 'id' | 'uploadedAt'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      employees: prev.employees.map((e: Employee) =>
        e.id === employeeId
          ? { ...e, documents: [{ ...doc, id: uid('doc'), uploadedAt: TODAY }, ...e.documents] }
          : e
      ),
    }));
    pushToast({ title: 'Document uploaded', description: `${doc.name} saved to profile.`, variant: 'success' });
  }, [pushToast]);

  // Attendance & Holidays
  const addHoliday = useCallback((holiday: Omit<Holiday, 'id'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      holidays: [...prev.holidays, { ...holiday, id: uid('hol') }].sort((a, b) => a.date.localeCompare(b.date)),
    }));
    pushToast({ title: 'Holiday added', description: `${holiday.name} added to the shared calendar.`, variant: 'success' });
  }, [pushToast]);

  const assignShift = useCallback((employeeId: string, shiftId: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      employees: prev.employees.map((e: Employee) => (e.id === employeeId ? { ...e, shiftId } : e)),
    }));
    pushToast({ title: 'Shift updated', description: 'Employee shift assignment saved.', variant: 'success' });
  }, [pushToast]);

  // Leave
  const submitLeaveRequest = useCallback((data: { type: LeaveRequest['type']; startDate: string; endDate: string; reason: string }) => {
    const days = Math.max(1, daysBetween(data.startDate, data.endDate));
    setState((prev: typeof state) => {
      const emp = prev.employees.find((e: Employee) => e.id === prev.currentUserId);
      const req: LeaveRequest = {
        id: uid('lv'),
        employeeId: prev.currentUserId,
        type: data.type,
        startDate: data.startDate,
        endDate: data.endDate,
        days,
        reason: data.reason,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        leaveRequests: [req, ...prev.leaveRequests],
        activities: addActivity(prev, `requested ${days}d ${data.type} leave`, `${data.startDate} → ${data.endDate}`, 'leave'),
        notifications: addNotif(prev, {
          title: 'New Leave Request',
          message: `${emp?.firstName ?? 'Employee'} requested ${days} day(s) of ${data.type} leave.`,
          type: 'warning',
          audience: 'hr',
          route: 'leave',
        }),
      };
    });
    pushToast({ title: 'Leave request submitted', description: `${days} day(s) sent to HR for review.`, variant: 'success' });
  }, [addActivity, addNotif, pushToast]);

  const reviewLeaveRequest = useCallback((id: string, status: Exclude<RequestStatus, 'pending'>, comment: string) => {
    const prevReq = state.leaveRequests.find((l: LeaveRequest) => l.id === id);
    const prevEmp = prevReq ? state.employees.find((e: Employee) => e.id === prevReq.employeeId) : undefined;
    const prevUsed = prevReq && prevEmp ? prevEmp.leaveBalance[prevReq.type as keyof typeof prevEmp.leaveBalance].used : 0;

    setState((prev: typeof state) => {
      const req = prev.leaveRequests.find((l: LeaveRequest) => l.id === id);
      if (!req) return prev;
      const emp = prev.employees.find((e: Employee) => e.id === req.employeeId);
      const nextEmployees = status === 'approved'
        ? prev.employees.map((e: Employee) =>
            e.id === req.employeeId
              ? {
                  ...e,
                  leaveBalance: {
                    ...e.leaveBalance,
                    [req.type]: {
                      ...e.leaveBalance[req.type as keyof typeof e.leaveBalance],
                      used: Math.min(
                        e.leaveBalance[req.type as keyof typeof e.leaveBalance].total,
                        e.leaveBalance[req.type as keyof typeof e.leaveBalance].used + req.days
                      ),
                    },
                  },
                }
              : e
          )
        : prev.employees;
      return {
        ...prev,
        employees: nextEmployees,
        leaveRequests: prev.leaveRequests.map((l: LeaveRequest) =>
          l.id === id
            ? { ...l, status, comment, reviewedBy: prev.currentUserId, reviewedAt: new Date().toISOString() }
            : l
        ),
        activities: addActivity(prev, `${status} leave request for`, emp ? `${emp.firstName} ${emp.lastName}` : req.employeeId, 'leave'),
        notifications: addNotif(prev, {
          title: `Leave ${status === 'approved' ? 'Approved' : 'Declined'}`,
          message: `Your ${req.type} leave (${req.startDate}) was ${status}.${comment ? ` Note: ${comment}` : ''}`,
          type: status === 'approved' ? 'success' : 'alert',
          audience: req.employeeId,
          route: 'my-leave',
        }),
      };
    });
    pushToast({
      title: prevEmp ? `${prevEmp.firstName}’s leave ${status}` : `Leave ${status}`,
      variant: status === 'approved' ? 'success' : 'warning',
      actionLabel: prevReq ? 'Undo' : undefined,
      onAction: prevReq
        ? () => {
            setState((prev: typeof state) => ({
              ...prev,
              leaveRequests: prev.leaveRequests.map((l: LeaveRequest) => (l.id === id ? prevReq : l)),
              employees: prev.employees.map((e: Employee) =>
                e.id === prevReq.employeeId
                  ? {
                      ...e,
                      leaveBalance: {
                        ...e.leaveBalance,
                        [prevReq.type]: {
                          ...e.leaveBalance[prevReq.type as keyof typeof e.leaveBalance],
                          used: prevUsed,
                        },
                      },
                    }
                  : e
              ),
            }));
          }
        : undefined,
    });
  }, [state.leaveRequests, state.employees, addActivity, addNotif, pushToast]);

  // Recruitment
  const addJobPosting = useCallback((job: Omit<JobPosting, 'id' | 'postedAt'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      jobs: [{ ...job, id: uid('job'), postedAt: TODAY }, ...prev.jobs],
      activities: addActivity(prev, 'published new role', job.title, 'recruitment'),
    }));
    pushToast({ title: 'Job posting live', description: `${job.title} is now open.`, variant: 'success' });
  }, [addActivity, pushToast]);

  const updateJobStatus = useCallback((id: string, status: JobPosting['status']) => {
    setState((prev: typeof state) => ({
      ...prev,
      jobs: prev.jobs.map((j: JobPosting) => (j.id === id ? { ...j, status } : j)),
    }));
    pushToast({ title: 'Posting updated', description: `Role marked as ${status}.`, variant: 'info' });
  }, [pushToast]);

  const addCandidate = useCallback((cand: Omit<Candidate, 'id' | 'appliedAt'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      candidates: [{ ...cand, id: uid('cand'), appliedAt: TODAY }, ...prev.candidates],
      activities: addActivity(prev, 'added candidate', cand.name, 'recruitment'),
    }));
    pushToast({ title: 'Candidate added', description: `${cand.name} entered the pipeline.`, variant: 'success' });
  }, [addActivity, pushToast]);

  const moveCandidateStage = useCallback((id: string, stage: CandidateStage) => {
    setState((prev: typeof state) => {
      const cand = prev.candidates.find((c: Candidate) => c.id === id);
      return {
        ...prev,
        candidates: prev.candidates.map((c: Candidate) => (c.id === id ? { ...c, stage } : c)),
        activities: addActivity(prev, `moved ${cand?.name ?? 'candidate'} to`, stage, 'recruitment'),
      };
    });
    pushToast({ title: 'Pipeline updated', description: `Moved to ${stage}.`, variant: 'info' });
  }, [addActivity, pushToast]);

  const updateCandidate = useCallback((id: string, patch: Partial<Candidate>) => {
    setState((prev: typeof state) => ({
      ...prev,
      candidates: prev.candidates.map((c: Candidate) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    pushToast({ title: 'Candidate updated', description: 'Details saved.', variant: 'success' });
  }, [pushToast]);

  // Onboarding / Offboarding
  const toggleChecklistTask = useCallback((id: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      checklistTasks: prev.checklistTasks.map((t: ChecklistTask) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  }, []);

  const addChecklistTask = useCallback((task: Omit<ChecklistTask, 'id' | 'completed'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      checklistTasks: [{ ...task, id: uid('chk'), completed: false }, ...prev.checklistTasks],
    }));
    pushToast({ title: 'Task added', description: task.title, variant: 'success' });
  }, [pushToast]);

  const deleteChecklistTask = useCallback((id: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      checklistTasks: prev.checklistTasks.filter((t: ChecklistTask) => t.id !== id),
    }));
    pushToast({ title: 'Task removed', variant: 'info' });
  }, [pushToast]);

  // Payroll & Expenses
  const advancePayrollRun = useCallback((id: string, status: PayrollRun['status']) => {
    setState((prev: typeof state) => {
      const run = prev.payrollRuns.find((r: PayrollRun) => r.id === id);
      const actor = prev.employees.find((e: Employee) => e.id === prev.currentUserId);
      const nextPayslips = status === 'processed'
        ? prev.payslips.map((ps: Payslip) => (ps.payrollRunId === id ? { ...ps, status: 'paid' as const, paidDate: TODAY } : ps))
        : prev.payslips;
      return {
        ...prev,
        payrollRuns: prev.payrollRuns.map((r: PayrollRun) =>
          r.id === id
            ? {
                ...r,
                status,
                ...(status === 'processed' ? { processedAt: new Date().toISOString(), processedBy: actor ? `${actor.firstName} ${actor.lastName}` : 'HR Admin' } : {}),
              }
            : r
        ),
        payslips: nextPayslips,
        activities: addActivity(prev, status === 'processed' ? 'processed payroll run for' : 'updated payroll run for', run?.label ?? id, 'payroll'),
        notifications: status === 'processed'
          ? addNotif(prev, {
              title: `${run?.label ?? 'Monthly'} Payslip Available`,
              message: 'Your latest payslip has been processed and is ready to download.',
              type: 'success',
              audience: 'all',
              route: 'my-payroll',
            })
          : prev.notifications,
      };
    });
    pushToast({
      title: status === 'processed' ? 'Payroll processed' : 'Payroll moved to review',
      description: status === 'processed' ? 'All employee payslips are now live.' : 'Ready for final verification.',
      variant: 'success',
    });
  }, [addActivity, addNotif, pushToast]);

  const submitExpense = useCallback((data: Omit<ExpenseClaim, 'id' | 'employeeId' | 'status' | 'submittedAt'>) => {
    setState((prev: typeof state) => {
      const emp = prev.employees.find((e: Employee) => e.id === prev.currentUserId);
      return {
        ...prev,
        expenses: [
          {
            ...data,
            id: uid('exp'),
            employeeId: prev.currentUserId,
            status: 'pending',
            submittedAt: new Date().toISOString(),
          },
          ...prev.expenses,
        ],
        activities: addActivity(prev, 'submitted expense claim', `${data.title} ($${data.amount})`, 'expense'),
        notifications: addNotif(prev, {
          title: 'New Expense Claim',
          message: `${emp?.firstName ?? 'Employee'} submitted $${data.amount} for ${data.category}.`,
          type: 'info',
          audience: 'hr',
          route: 'payroll',
        }),
      };
    });
    pushToast({ title: 'Expense submitted', description: `$${data.amount} claim queued for HR approval.`, variant: 'success' });
  }, [addActivity, addNotif, pushToast]);

  const reviewExpense = useCallback((id: string, status: Exclude<RequestStatus, 'pending'>, comment: string) => {
    const prevExp = state.expenses.find((x: ExpenseClaim) => x.id === id);
    setState((prev: typeof state) => {
      const exp = prev.expenses.find((x: ExpenseClaim) => x.id === id);
      if (!exp) return prev;
      return {
        ...prev,
        expenses: prev.expenses.map((x: ExpenseClaim) => (x.id === id ? { ...x, status, comment } : x)),
        notifications: addNotif(prev, {
          title: `Expense ${status === 'approved' ? 'Approved' : 'Declined'}`,
          message: `"${exp.title}" ($${exp.amount}) was ${status}.`,
          type: status === 'approved' ? 'success' : 'alert',
          audience: exp.employeeId,
          route: 'my-expenses',
        }),
      };
    });
    pushToast({
      title: prevExp ? `Expense "${prevExp.title}" ${status}` : `Expense ${status}`,
      variant: status === 'approved' ? 'success' : 'warning',
      actionLabel: prevExp ? 'Undo' : undefined,
      onAction: prevExp
        ? () => {
            setState((prev: typeof state) => ({
              ...prev,
              expenses: prev.expenses.map((x: ExpenseClaim) => (x.id === id ? prevExp : x)),
            }));
          }
        : undefined,
    });
  }, [state.expenses, addNotif, pushToast]);

  // Performance
  const addGoal = useCallback((data: Omit<Goal, 'id'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      goals: [{ ...data, id: uid('gl') }, ...prev.goals],
    }));
    pushToast({ title: 'Goal created', description: data.title, variant: 'success' });
  }, [pushToast]);

  const updateGoalProgress = useCallback((id: string, progress: number) => {
    const clamped = Math.max(0, Math.min(100, progress));
    setState((prev: typeof state) => ({
      ...prev,
      goals: prev.goals.map((g: Goal) =>
        g.id === id ? { ...g, progress: clamped, status: clamped === 100 ? 'completed' : g.status === 'completed' ? 'on_track' : g.status } : g
      ),
    }));
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setState((prev: typeof state) => ({ ...prev, goals: prev.goals.filter((g: Goal) => g.id !== id) }));
    pushToast({ title: 'Goal removed', variant: 'info' });
  }, [pushToast]);

  const addFeedback = useCallback((data: Omit<FeedbackItem, 'id' | 'fromId' | 'createdAt'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      feedback: [{ ...data, id: uid('fb'), fromId: prev.currentUserId, createdAt: new Date().toISOString() }, ...prev.feedback],
    }));
    pushToast({ title: 'Feedback sent', description: 'Shared thoughtfully with your teammate.', variant: 'success' });
  }, [pushToast]);

  const submitReview = useCallback((data: Omit<PerformanceReview, 'id' | 'reviewerId' | 'submittedAt'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      reviews: [{ ...data, id: uid('rev'), reviewerId: prev.currentUserId, submittedAt: TODAY }, ...prev.reviews],
    }));
    pushToast({ title: 'Review submitted', variant: 'success' });
  }, [pushToast]);

  // Training
  const addCourse = useCallback((course: Omit<Course, 'id'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      courses: [{ ...course, id: uid('crs') }, ...prev.courses],
    }));
    pushToast({ title: 'Course published', description: course.title, variant: 'success' });
  }, [pushToast]);

  const enrollInCourse = useCallback((courseId: string, employeeId?: string) => {
    setState((prev: typeof state) => {
      const targetId = employeeId ?? prev.currentUserId;
      const exists = prev.enrollments.some((en: Enrollment) => en.courseId === courseId && en.employeeId === targetId);
      if (exists) return prev;
      const en: Enrollment = {
        id: uid('enr'),
        courseId,
        employeeId: targetId,
        progress: 0,
        status: 'in_progress',
        enrolledAt: TODAY,
        dueDate: '2027-02-28',
      };
      return { ...prev, enrollments: [en, ...prev.enrollments] };
    });
    pushToast({ title: 'Enrolled in course', description: 'Added to your learning track.', variant: 'success' });
  }, [pushToast]);

  const updateEnrollmentProgress = useCallback((enrollmentId: string, progress: number) => {
    const clamped = Math.max(0, Math.min(100, progress));
    setState((prev: typeof state) => ({
      ...prev,
      enrollments: prev.enrollments.map((en: Enrollment) =>
        en.id === enrollmentId
          ? {
              ...en,
              progress: clamped,
              status: clamped === 100 ? 'completed' : clamped > 0 ? 'in_progress' : 'assigned',
              completedAt: clamped === 100 ? TODAY : undefined,
            }
          : en
      ),
    }));
    if (clamped === 100) {
      pushToast({ title: 'Course completed! 🎉', description: 'Certificate added to your learning profile.', variant: 'success' });
    }
  }, [pushToast]);

  // Tickets
  const createTicket = useCallback((data: { subject: string; category: Ticket['category']; priority: Ticket['priority']; description: string }) => {
    setState((prev: typeof state) => ({
      ...prev,
      tickets: [
        {
          id: `tkt-${Math.floor(1045 + Math.random() * 890)}`,
          employeeId: prev.currentUserId,
          ...data,
          status: 'open',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          assigneeId: 'emp-40',
          responses: [],
        },
        ...prev.tickets,
      ],
      activities: addActivity(prev, 'opened HR ticket', data.subject, 'ticket'),
      notifications: addNotif(prev, {
        title: 'New Helpdesk Ticket',
        message: `${data.subject} (${data.priority} priority)`,
        type: data.priority === 'urgent' || data.priority === 'high' ? 'alert' : 'info',
        audience: 'hr',
        route: 'operations',
      }),
    }));
    pushToast({ title: 'Ticket submitted', description: 'HR Helpdesk will reply shortly.', variant: 'success' });
  }, [addActivity, addNotif, pushToast]);

  const replyToTicket = useCallback((ticketId: string, message: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      tickets: prev.tickets.map((t: Ticket) =>
        t.id === ticketId
          ? {
              ...t,
              updatedAt: new Date().toISOString(),
              status: t.status === 'open' ? 'in_progress' : t.status,
              responses: [...t.responses, { id: uid('tr'), senderId: prev.currentUserId, message, createdAt: new Date().toISOString() }],
            }
          : t
      ),
    }));
    pushToast({ title: 'Reply sent', variant: 'success' });
  }, [pushToast]);

  const updateTicketStatus = useCallback((ticketId: string, status: Ticket['status']) => {
    const prevTicket = state.tickets.find((t: Ticket) => t.id === ticketId);
    setState((prev: typeof state) => ({
      ...prev,
      tickets: prev.tickets.map((t: Ticket) => (t.id === ticketId ? { ...t, status, updatedAt: new Date().toISOString() } : t)),
    }));
    pushToast({
      title: `Ticket marked ${status.replace('_', ' ')}`,
      variant: 'info',
      actionLabel: prevTicket ? 'Undo' : undefined,
      onAction: prevTicket
        ? () => {
            setState((prev: typeof state) => ({
              ...prev,
              tickets: prev.tickets.map((t: Ticket) => (t.id === ticketId ? prevTicket : t)),
            }));
          }
        : undefined,
    });
  }, [state.tickets, pushToast]);

  // Announcements
  const addAnnouncement = useCallback((data: Omit<Announcement, 'id' | 'authorId' | 'createdAt' | 'acknowledgedBy'>) => {
    setState((prev: typeof state) => ({
      ...prev,
      announcements: [
        {
          ...data,
          id: uid('ann'),
          authorId: prev.currentUserId,
          createdAt: new Date().toISOString(),
          acknowledgedBy: [prev.currentUserId],
        },
        ...prev.announcements,
      ],
      notifications: addNotif(prev, {
        title: `Announcement: ${data.title}`,
        message: data.body.slice(0, 90),
        type: 'info',
        audience: 'all',
        route: 'home',
      }),
    }));
    pushToast({ title: 'Announcement published', description: 'Visible in both portals now.', variant: 'success' });
  }, [addNotif, pushToast]);

  const toggleAcknowledgeAnnouncement = useCallback((id: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      announcements: prev.announcements.map((a: Announcement) => {
        if (a.id !== id) return a;
        const exists = a.acknowledgedBy.includes(prev.currentUserId);
        return {
          ...a,
          acknowledgedBy: exists ? a.acknowledgedBy.filter((x) => x !== prev.currentUserId) : [...a.acknowledgedBy, prev.currentUserId],
        };
      }),
    }));
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      announcements: prev.announcements.filter((a: Announcement) => a.id !== id),
    }));
    pushToast({ title: 'Announcement deleted', variant: 'info' });
  }, [pushToast]);

  // Notifications & Settings
  const markNotificationRead = useCallback((id: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      notifications: prev.notifications.map((n: NotificationItem) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev: typeof state) => ({
      ...prev,
      notifications: prev.notifications.map((n: NotificationItem) => ({ ...n, read: true })),
    }));
    pushToast({ title: 'All caught up', description: 'Notifications marked as read.', variant: 'info' });
  }, [pushToast]);

  const updateSettings = useCallback((patch: Partial<CompanySettings>) => {
    setState((prev: typeof state) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    pushToast({ title: 'Settings saved', variant: 'success' });
  }, [pushToast]);

  const togglePermission = useCallback((moduleName: string, roleKey: 'hrAdmin' | 'employee', perm: 'view' | 'create' | 'edit' | 'delete' | 'approve') => {
    setState((prev: typeof state) => ({
      ...prev,
      settings: {
        ...prev.settings,
        permissions: prev.settings.permissions.map((p: CompanySettings['permissions'][number]) =>
          p.module === moduleName ? { ...p, [roleKey]: { ...p[roleKey], [perm]: !p[roleKey][perm] } } : p
        ),
      },
    }));
  }, []);

  // Chat
  const markChannelRead = useCallback((channelId: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      channels: prev.channels.map((c: ChatChannel) => (c.id === channelId ? { ...c, unreadCount: 0 } : c)),
    }));
  }, []);

  const sendChatMessage = useCallback(
    (channelId: string, text: string, options?: { attachments?: ChatAttachment[]; poll?: ChatPoll }) => {
      const msg: ChatMessage = {
        id: uid('msg'),
        channelId,
        senderId: state.currentUserId,
        text,
        createdAt: new Date().toISOString(),
        reactions: [],
        attachments: options?.attachments,
        poll: options?.poll,
        replies: [],
      };
      setState((prev: typeof state) => ({
        ...prev,
        messages: [...prev.messages, msg],
        channels: prev.channels.map((c: ChatChannel) => (c.id === channelId ? { ...c, unreadCount: 0 } : c)),
      }));

      // Simulated real-time reply in non-announcement channels
      const targetChannel = state.channels.find((c: ChatChannel) => c.id === channelId);
      if (targetChannel && !targetChannel.hrOnlyPost && !options?.poll) {
        const candidates = state.employees.filter(
          (e: Employee) => e.id !== state.currentUserId && e.onlineStatus === 'online'
        );
        const responder = candidates[Math.floor(Math.random() * candidates.length)] ?? state.employees[1];
        if (responder) {
          setTypingChannelId(channelId);
          setTypingUserName(`${responder.firstName} ${responder.lastName}`);
          if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
          replyTimerRef.current = window.setTimeout(() => {
            const pool = SIMULATED_REPLIES[channelId] ?? SIMULATED_REPLIES.default;
            const replyText = pool[Math.floor(Math.random() * pool.length)];
            setState((prev: typeof state) => ({
              ...prev,
              messages: [
                ...prev.messages,
                {
                  id: uid('msg'),
                  channelId,
                  senderId: responder.id,
                  text: replyText,
                  createdAt: new Date().toISOString(),
                  reactions: [],
                  replies: [],
                },
              ],
            }));
            setTypingChannelId(null);
            setTypingUserName(null);
          }, 1900);
        }
      }
    },
    [state.currentUserId, state.channels, state.employees]
  );

  const toggleReaction = useCallback((messageId: string, emoji: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      messages: prev.messages.map((m: ChatMessage) => {
        if (m.id !== messageId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        let nextReactions = m.reactions;
        if (!existing) {
          nextReactions = [...m.reactions, { emoji, userIds: [prev.currentUserId] }];
        } else if (existing.userIds.includes(prev.currentUserId)) {
          const users = existing.userIds.filter((u) => u !== prev.currentUserId);
          nextReactions = users.length === 0 ? m.reactions.filter((r) => r.emoji !== emoji) : m.reactions.map((r) => (r.emoji === emoji ? { ...r, userIds: users } : r));
        } else {
          nextReactions = m.reactions.map((r) => (r.emoji === emoji ? { ...r, userIds: [...r.userIds, prev.currentUserId] } : r));
        }
        return { ...m, reactions: nextReactions };
      }),
    }));
  }, []);

  const votePoll = useCallback((messageId: string, optionId: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      messages: prev.messages.map((m: ChatMessage) => {
        if (m.id !== messageId || !m.poll) return m;
        return {
          ...m,
          poll: {
            ...m.poll,
            options: m.poll.options.map((opt) => {
              const cleaned = opt.votes.filter((u) => u !== prev.currentUserId);
              if (opt.id === optionId && !opt.votes.includes(prev.currentUserId)) {
                return { ...opt, votes: [...cleaned, prev.currentUserId] };
              }
              return { ...opt, votes: cleaned };
            }),
          },
        };
      }),
    }));
  }, []);

  const addThreadReply = useCallback((messageId: string, text: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      messages: prev.messages.map((m: ChatMessage) =>
        m.id === messageId
          ? { ...m, replies: [...m.replies, { id: uid('rep'), senderId: prev.currentUserId, text, createdAt: new Date().toISOString() }] }
          : m
      ),
    }));
  }, []);

  const togglePinMessage = useCallback((messageId: string) => {
    setState((prev: typeof state) => {
      const msg = prev.messages.find((m: ChatMessage) => m.id === messageId);
      if (!msg) return prev;
      const nextPinned = !msg.pinned;
      return {
        ...prev,
        messages: prev.messages.map((m: ChatMessage) => (m.id === messageId ? { ...m, pinned: nextPinned } : m)),
        channels: prev.channels.map((c: ChatChannel) =>
          c.id === msg.channelId
            ? {
                ...c,
                pinnedMessageIds: nextPinned
                  ? Array.from(new Set([...c.pinnedMessageIds, messageId]))
                  : c.pinnedMessageIds.filter((id) => id !== messageId),
              }
            : c
        ),
      };
    });
    pushToast({ title: 'Message pin updated', variant: 'info' });
  }, [pushToast]);

  const deleteChatMessage = useCallback((messageId: string) => {
    setState((prev: typeof state) => ({
      ...prev,
      messages: prev.messages.map((m: ChatMessage) => (m.id === messageId ? { ...m, deleted: true, text: 'This message was removed by HR moderation.' } : m)),
    }));
    pushToast({ title: 'Message moderated', variant: 'warning' });
  }, [pushToast]);

  const createDirectMessage = useCallback((targetEmployeeId: string) => {
    if (targetEmployeeId === state.currentUserId) return state.channels[0]?.id ?? 'ch-general';
    const existing = state.channels.find(
      (c: ChatChannel) =>
        c.type === 'dm' &&
        c.memberIds.length === 2 &&
        c.memberIds.includes(targetEmployeeId) &&
        c.memberIds.includes(state.currentUserId)
    );
    if (existing) return existing.id;
    const emp = state.employees.find((e: Employee) => e.id === targetEmployeeId);
    const id = uid('dm');
    const newCh: ChatChannel = {
      id,
      name: emp ? `${emp.firstName} ${emp.lastName}` : 'Direct Message',
      type: 'dm',
      memberIds: [state.currentUserId, targetEmployeeId],
      unreadCount: 0,
      pinnedMessageIds: [],
    };
    setState((prev: typeof state) => ({ ...prev, channels: [...prev.channels, newCh] }));
    return id;
  }, [state.channels, state.currentUserId, state.employees]);

  const value: AppStoreContextValue = {
    ...state,
    toasts,
    commandOpen,
    typingChannelId,
    typingUserName,
    celebrationTrigger,
    celebrationMessage,
    currentUser,
    getEmployee,
    login,
    logout,
    switchRole,
    setActiveRoute,
    setSidebarCollapsed,
    setCommandOpen,
    toggleTheme,
    pushToast,
    dismissToast,
    triggerCelebration,
    clearCelebration,
    resetDemoData,
    clockIn,
    clockOut,
    addEmployee,
    updateEmployee,
    deactivateEmployee,
    addEmployeeDocument,
    addHoliday,
    assignShift,
    submitLeaveRequest,
    reviewLeaveRequest,
    addJobPosting,
    updateJobStatus,
    addCandidate,
    moveCandidateStage,
    updateCandidate,
    toggleChecklistTask,
    addChecklistTask,
    deleteChecklistTask,
    advancePayrollRun,
    submitExpense,
    reviewExpense,
    addGoal,
    updateGoalProgress,
    deleteGoal,
    addFeedback,
    submitReview,
    addCourse,
    enrollInCourse,
    updateEnrollmentProgress,
    createTicket,
    replyToTicket,
    updateTicketStatus,
    addAnnouncement,
    toggleAcknowledgeAnnouncement,
    deleteAnnouncement,
    markNotificationRead,
    markAllNotificationsRead,
    updateSettings,
    togglePermission,
    markChannelRead,
    sendChatMessage,
    toggleReaction,
    votePoll,
    addThreadReply,
    togglePinMessage,
    deleteChatMessage,
    createDirectMessage,
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
};

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
