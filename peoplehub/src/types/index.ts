export type Role = 'hr' | 'employee';

export type DepartmentId =
  | 'engineering'
  | 'product'
  | 'design'
  | 'marketing'
  | 'sales'
  | 'people';

export interface Department {
  id: DepartmentId;
  name: string;
  color: string;
  leadId: string;
  budget: number;
  description: string;
}

export type EmploymentStatus = 'active' | 'on_leave' | 'onboarding' | 'offboarding' | 'inactive';
export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export interface EmployeeDocument {
  id: string;
  name: string;
  category: 'Contract' | 'ID Proof' | 'Tax' | 'Policy' | 'Certification' | 'Other';
  uploadedAt: string;
  size: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  type: 'hire' | 'promotion' | 'review' | 'leave' | 'asset' | 'note';
}

export interface LeaveBalance {
  annual: { total: number; used: number };
  sick: { total: number; used: number };
  casual: { total: number; used: number };
  parental: { total: number; used: number };
}

export interface SalaryStructure {
  baseAnnual: number;
  bonusAnnual: number;
  allowanceMonthly: number;
  deductionPct: number; // tax + benefits %
}

export interface Employee {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatarColor: string;
  roleTitle: string;
  department: DepartmentId;
  portalRole: Role;
  managerId: string | null;
  status: EmploymentStatus;
  workMode: WorkMode;
  location: string;
  joinDate: string; // YYYY-MM-DD
  birthDate: string; // MM-DD for celebrations
  birthdayToday?: boolean;
  anniversaryToday?: boolean;
  onlineStatus: 'online' | 'away' | 'offline';
  shiftId: string;
  bio: string;
  emergencyContact: string;
  leaveBalance: LeaveBalance;
  salary: SalaryStructure;
  documents: EmployeeDocument[];
  history: TimelineEvent[];
  assets: string[];
}

export interface Shift {
  id: string;
  name: string;
  startTime: string; // HH:mm
  endTime: string;
  graceMinutes: number;
  color: string;
  days: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  clockIn: string | null; // HH:mm
  clockOut: string | null;
  status: 'present' | 'late' | 'absent' | 'on_leave' | 'half_day' | 'holiday';
  workMode: WorkMode;
  hoursWorked: number;
  note?: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  type: 'Public' | 'Company' | 'Optional';
  description: string;
}

export type LeaveType = 'annual' | 'sick' | 'casual' | 'parental';
export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: RequestStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  comment?: string;
}

export type CandidateStage = 'applied' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';

export interface JobPosting {
  id: string;
  title: string;
  department: DepartmentId;
  location: string;
  workMode: WorkMode;
  type: 'Full-time' | 'Contract' | 'Internship';
  salaryRange: string;
  status: 'open' | 'paused' | 'closed';
  openings: number;
  postedAt: string;
  description: string;
}

export interface Candidate {
  id: string;
  jobId: string;
  name: string;
  email: string;
  avatarColor: string;
  experienceYears: number;
  stage: CandidateStage;
  rating: number;
  source: string;
  appliedAt: string;
  interviewDate?: string;
  interviewer?: string;
  offerAmount?: number;
  offerStatus?: 'draft' | 'sent' | 'accepted' | 'declined';
  notes: string;
}

export interface ChecklistTask {
  id: string;
  employeeId: string;
  flow: 'onboarding' | 'offboarding';
  title: string;
  category: 'Documents' | 'IT & Assets' | 'Access' | 'Orientation' | 'Handover';
  owner: string;
  dueDate: string;
  completed: boolean;
}

export interface PayrollRun {
  id: string;
  month: string; // e.g. '2026-12'
  label: string;
  status: 'draft' | 'review' | 'processed';
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  employeeCount: number;
  processedAt?: string;
  processedBy?: string;
}

export interface Payslip {
  id: string;
  payrollRunId: string;
  employeeId: string;
  month: string;
  label: string;
  basePay: number;
  allowances: number;
  bonus: number;
  deductions: number;
  netPay: number;
  status: 'paid' | 'pending';
  paidDate?: string;
}

export interface ExpenseClaim {
  id: string;
  employeeId: string;
  title: string;
  category: 'Travel' | 'Meals' | 'Software' | 'Equipment' | 'Training' | 'Wellness';
  amount: number;
  date: string;
  receiptName: string;
  description: string;
  status: RequestStatus;
  comment?: string;
  submittedAt: string;
}

export interface Goal {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  cycle: string;
  category: 'Delivery' | 'Growth' | 'Leadership' | 'Quality';
  progress: number;
  dueDate: string;
  status: 'on_track' | 'at_risk' | 'completed';
}

export interface ReviewCycle {
  id: string;
  name: string;
  period: string;
  status: 'active' | 'upcoming' | 'completed';
  completionPct: number;
  dueDate: string;
}

export interface PerformanceReview {
  id: string;
  cycleId: string;
  employeeId: string;
  reviewerId: string;
  rating: number; // 1-5
  strengths: string;
  growthAreas: string;
  submittedAt: string;
}

export interface FeedbackItem {
  id: string;
  fromId: string;
  toId: string;
  type: 'praise' | 'constructive' | 'coaching';
  message: string;
  createdAt: string;
  isPublic: boolean;
}

export interface Course {
  id: string;
  title: string;
  category: 'Engineering' | 'Leadership' | 'Compliance' | 'Product' | 'Design' | 'Wellbeing';
  durationHours: number;
  instructor: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  mandatory: boolean;
  description: string;
  modules: number;
  accent: string;
}

export interface Enrollment {
  id: string;
  courseId: string;
  employeeId: string;
  progress: number;
  status: 'assigned' | 'in_progress' | 'completed';
  enrolledAt: string;
  completedAt?: string;
  dueDate: string;
}

export interface Ticket {
  id: string;
  employeeId: string;
  subject: string;
  category: 'Payroll' | 'IT Support' | 'Leave & Policy' | 'Facilities' | 'Benefits' | 'Other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  description: string;
  createdAt: string;
  updatedAt: string;
  assigneeId?: string;
  responses: {
    id: string;
    senderId: string;
    message: string;
    createdAt: string;
  }[];
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  authorId: string;
  category: 'Company' | 'Policy' | 'Event' | 'Celebration' | 'IT';
  pinned: boolean;
  createdAt: string;
  acknowledgedBy: string[];
}

export interface PolicyDoc {
  id: string;
  title: string;
  category: 'HR' | 'Security' | 'Finance' | 'Remote Work' | 'Conduct';
  version: string;
  updatedAt: string;
  summary: string;
  readTime: string;
  sections: { heading: string; content: string }[];
}

export interface ActivityItem {
  id: string;
  actorId: string;
  action: string;
  target: string;
  category: 'leave' | 'employee' | 'payroll' | 'recruitment' | 'expense' | 'chat' | 'ticket' | 'training';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  audience: Role | 'all' | string; // 'hr' | 'employee' | 'all' | employeeId
  read: boolean;
  createdAt: string;
  route?: string;
}

export interface RolePermission {
  module: string;
  hrAdmin: { view: boolean; create: boolean; edit: boolean; delete: boolean; approve: boolean };
  employee: { view: boolean; create: boolean; edit: boolean; delete: boolean; approve: boolean };
}

// Community Chat
export interface ChatChannel {
  id: string;
  name: string;
  type: 'channel' | 'dm';
  description?: string;
  department?: DepartmentId;
  hrOnlyPost?: boolean;
  memberIds: string[];
  unreadCount: number;
  pinnedMessageIds: string[];
}

export interface ChatReaction {
  emoji: string;
  userIds: string[];
}

export interface ChatAttachment {
  name: string;
  size: string;
  type: 'image' | 'pdf' | 'doc' | 'sheet';
}

export interface ChatPoll {
  question: string;
  options: { id: string; text: string; votes: string[] }[];
}

export interface ChatThreadReply {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  text: string;
  createdAt: string;
  reactions: ChatReaction[];
  attachments?: ChatAttachment[];
  poll?: ChatPoll;
  replies: ChatThreadReply[];
  pinned?: boolean;
  edited?: boolean;
  deleted?: boolean;
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  timezone: string;
  currency: string;
  workWeek: string;
  fiscalYearStart: string;
  autoApproveShortLeave: boolean;
  requireExpenseReceipts: boolean;
  emailDigestEnabled: boolean;
  ssoEnabled: boolean;
  permissions: RolePermission[];
}

export interface ActiveClockSession {
  employeeId: string;
  startedAt: number; // timestamp ms
  date: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
}
