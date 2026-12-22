export interface PageMeta {
  title: string;
  description: string;
}

export const PAGE_META: Record<string, PageMeta> = {
  login: {
    title: 'Sign in | PeopleHub',
    description: 'Sign in to PeopleHub HR Admin or Employee portal to manage people, attendance, leave, payroll, and communication.',
  },
  overview: {
    title: 'Overview | PeopleHub HR',
    description: 'Review pending approvals, headcount, attendance trends, and department metrics across your organization.',
  },
  employees: {
    title: 'Employees | PeopleHub HR',
    description: 'Search, filter, add, edit, and organize employee profiles, documents, shifts, and reporting lines.',
  },
  attendance: {
    title: 'Attendance and shifts | PeopleHub HR',
    description: 'Review daily clock-ins, late arrivals, shift assignments, and the shared company holiday calendar.',
  },
  leave: {
    title: 'Leave management | PeopleHub HR',
    description: 'Approve or decline leave requests, review balances, and inspect the team leave schedule.',
  },
  recruitment: {
    title: 'Recruitment | PeopleHub HR',
    description: 'Manage open job postings, candidate stages, interviews, and job offers.',
  },
  onboarding: {
    title: 'Onboarding and exit | PeopleHub HR',
    description: 'Track onboarding and offboarding checklists, document collection, and asset handovers.',
  },
  payroll: {
    title: 'Payroll | PeopleHub HR',
    description: 'Run monthly payroll, review salary structures, export CSV summaries, and approve reimbursements.',
  },
  performance: {
    title: 'Performance | PeopleHub HR',
    description: 'Track review cycles, employee goals, ratings, and team feedback.',
  },
  training: {
    title: 'Training | PeopleHub HR',
    description: 'Publish learning courses, assign training, and follow completion rates.',
  },
  operations: {
    title: 'Operations and settings | PeopleHub HR',
    description: 'Respond to helpdesk tickets, publish announcements, download CSV reports, and manage workspace settings.',
  },
  home: {
    title: 'Home | PeopleHub',
    description: 'Clock in or out, check your leave balance, review tasks, and read company announcements.',
  },
  'my-attendance': {
    title: 'My attendance | PeopleHub',
    description: 'View your personal clock-in history, shift schedule, and logged hours.',
  },
  'my-leave': {
    title: 'My leave | PeopleHub',
    description: 'Check remaining leave balances, submit new time-off requests, and track approval status.',
  },
  'my-payroll': {
    title: 'Payslips | PeopleHub',
    description: 'View your compensation summary and download monthly payslip statements.',
  },
  'my-expenses': {
    title: 'Expenses | PeopleHub',
    description: 'Submit reimbursement claims and follow approval status.',
  },
  'my-performance': {
    title: 'Goals and feedback | PeopleHub',
    description: 'Update personal goal progress and share feedback with teammates.',
  },
  'my-training': {
    title: 'Learning | PeopleHub',
    description: 'Enroll in company courses and track your completion progress.',
  },
  'my-tickets': {
    title: 'HR helpdesk | PeopleHub',
    description: 'Submit HR or IT support questions and view replies.',
  },
  'my-profile': {
    title: 'Profile and documents | PeopleHub',
    description: 'Update your contact details, upload verification documents, and view assigned assets.',
  },
  chat: {
    title: 'Community chat | PeopleHub',
    description: 'Message channels and teammates directly with threads, reactions, attachments, and polls.',
  },
  policies: {
    title: 'Company policies | PeopleHub',
    description: 'Read current remote work, leave, expense, and information security policies.',
  },
  privacy: {
    title: 'Privacy policy | PeopleHub',
    description: 'Learn how PeopleHub handles local workspace data and employee privacy.',
  },
  terms: {
    title: 'Terms of use | PeopleHub',
    description: 'Review acceptable use and account access guidelines for PeopleHub.',
  },
  support: {
    title: 'Support | PeopleHub',
    description: 'Contact the PeopleHub People Operations desk for sign-in, payroll, or account help.',
  },
  'not-found': {
    title: 'Page not found | PeopleHub',
    description: 'The page you requested could not be found on PeopleHub.',
  },
};

export const PUBLIC_ROUTES = ['login', 'privacy', 'terms', 'support'];

export const VALID_HR_ROUTES = [
  'overview',
  'employees',
  'attendance',
  'leave',
  'recruitment',
  'onboarding',
  'payroll',
  'performance',
  'training',
  'chat',
  'operations',
  'policies',
];

export const VALID_EMPLOYEE_ROUTES = [
  'home',
  'my-attendance',
  'my-leave',
  'my-payroll',
  'my-expenses',
  'my-performance',
  'my-training',
  'chat',
  'my-tickets',
  'my-profile',
  'policies',
];

export function applyPageMeta(routeKey: string) {
  const meta = PAGE_META[routeKey] ?? PAGE_META['not-found'];
  document.title = meta.title;
  let desc = document.querySelector('meta[name="description"]');
  if (!desc) {
    desc = document.createElement('meta');
    desc.setAttribute('name', 'description');
    document.head.appendChild(desc);
  }
  desc.setAttribute('content', meta.description);
}
