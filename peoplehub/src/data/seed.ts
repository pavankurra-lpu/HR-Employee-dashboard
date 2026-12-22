import {
  ActivityItem,
  Announcement,
  AttendanceRecord,
  Candidate,
  ChatChannel,
  ChatMessage,
  ChecklistTask,
  CompanySettings,
  Course,
  Department,
  DepartmentId,
  Employee,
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
  ReviewCycle,
  Shift,
  Ticket,
} from '../types';
import { TODAY } from '../utils/helpers';

export const DEPARTMENTS: Department[] = [
  {
    id: 'engineering',
    name: 'Engineering',
    color: '#B65FCF',
    leadId: 'emp-02',
    budget: 2450000,
    description: 'Platform architecture, web & mobile applications, infrastructure, and QA.',
  },
  {
    id: 'product',
    name: 'Product',
    color: '#FF9A62',
    leadId: 'emp-03',
    budget: 980000,
    description: 'Product strategy, roadmap execution, discovery, and analytics.',
  },
  {
    id: 'design',
    name: 'Design',
    color: '#35B58A',
    leadId: 'emp-04',
    budget: 760000,
    description: 'Brand identity, design systems, UX research, and interface craft.',
  },
  {
    id: 'marketing',
    name: 'Marketing',
    color: '#E07A9F',
    leadId: 'emp-05',
    budget: 820000,
    description: 'Growth campaigns, content, developer relations, and events.',
  },
  {
    id: 'sales',
    name: 'Sales',
    color: '#7E5A9B',
    leadId: 'emp-06',
    budget: 1320000,
    description: 'Enterprise accounts, solutions engineering, and customer expansion.',
  },
  {
    id: 'people',
    name: 'People & Ops',
    color: '#D98C5F',
    leadId: 'emp-01',
    budget: 640000,
    description: 'Talent acquisition, people operations, total rewards, and culture.',
  },
];

export const SHIFTS: Shift[] = [
  { id: 'sh-day', name: 'Core Day', startTime: '09:00', endTime: '17:30', graceMinutes: 15, color: '#B65FCF', days: 'Mon – Fri' },
  { id: 'sh-flex', name: 'Flex Morning', startTime: '08:00', endTime: '16:30', graceMinutes: 20, color: '#35B58A', days: 'Mon – Fri' },
  { id: 'sh-late', name: 'Americas Overlap', startTime: '11:00', endTime: '19:30', graceMinutes: 15, color: '#FF9A62', days: 'Mon – Fri' },
  { id: 'sh-hybrid', name: 'Support Rotation', startTime: '10:00', endTime: '18:30', graceMinutes: 10, color: '#E07A9F', days: 'Tue – Sat' },
];

export const HOLIDAYS: Holiday[] = [
  { id: 'hol-1', name: 'Christmas Day', date: '2026-12-25', type: 'Public', description: 'Global office closure for Christmas celebrations.' },
  { id: 'hol-2', name: 'Year-End Recharge Day', date: '2026-12-31', type: 'Company', description: 'Company-wide wellness day to close out 2026.' },
  { id: 'hol-3', name: "New Year's Day", date: '2027-01-01', type: 'Public', description: 'First day of the new year.' },
  { id: 'hol-4', name: 'Martin Luther King Jr. Day', date: '2027-01-18', type: 'Public', description: 'Observed holiday in US offices; optional globally.' },
  { id: 'hol-5', name: 'Lunar New Year', date: '2027-02-06', type: 'Optional', description: 'Floating cultural observance day.' },
  { id: 'hol-6', name: 'Spring Wellness Day', date: '2027-03-19', type: 'Company', description: 'Scheduled quarterly PeopleHub mental health day.' },
  { id: 'hol-7', name: 'Memorial Day', date: '2027-05-31', type: 'Public', description: 'Annual public observance holiday.' },
  { id: 'hol-8', name: 'Independence Day', date: '2027-07-04', type: 'Public', description: 'National holiday closure.' },
];

const AVATAR_COLORS = [
  '#8B3FA3', '#D46E42', '#268C6B', '#5E3878', '#A84A6E',
  '#4B3160', '#B55B7E', '#3A7D6A', '#9A54A8', '#C46A4A',
];

const RAW_EMPLOYEES: Array<{
  id: string;
  firstName: string;
  lastName: string;
  roleTitle: string;
  department: DepartmentId;
  portalRole: 'hr' | 'employee';
  managerId: string | null;
  status: Employee['status'];
  workMode: Employee['workMode'];
  location: string;
  joinDate: string;
  birthDate: string;
  baseAnnual: number;
  shiftId: string;
  onlineStatus: Employee['onlineStatus'];
  birthdayToday?: boolean;
  anniversaryToday?: boolean;
}> = [
  // People & Ops (5) - emp-01 is HR Admin demo account
  { id: 'emp-01', firstName: 'Maya', lastName: 'Patel', roleTitle: 'VP of People Operations', department: 'people', portalRole: 'hr', managerId: null, status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2021-03-15', birthDate: '04-12', baseAnnual: 178000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-02', firstName: 'Marcus', lastName: 'Chen', roleTitle: 'VP of Engineering', department: 'engineering', portalRole: 'employee', managerId: null, status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2020-11-02', birthDate: '08-21', baseAnnual: 215000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-03', firstName: 'Elena', lastName: 'Rostova', roleTitle: 'Head of Product', department: 'product', portalRole: 'employee', managerId: null, status: 'active', workMode: 'Hybrid', location: 'New York, NY', joinDate: '2021-06-10', birthDate: '12-22', baseAnnual: 192000, shiftId: 'sh-flex', onlineStatus: 'online', birthdayToday: true },
  { id: 'emp-04', firstName: 'Noah', lastName: 'Lindqvist', roleTitle: 'Design Director', department: 'design', portalRole: 'employee', managerId: null, status: 'active', workMode: 'Remote', location: 'Seattle, WA', joinDate: '2022-01-18', birthDate: '05-03', baseAnnual: 168000, shiftId: 'sh-flex', onlineStatus: 'away' },
  { id: 'emp-05', firstName: 'Amara', lastName: 'Okafor', roleTitle: 'Head of Marketing', department: 'marketing', portalRole: 'employee', managerId: null, status: 'active', workMode: 'Hybrid', location: 'Austin, TX', joinDate: '2021-12-22', birthDate: '09-14', baseAnnual: 162000, shiftId: 'sh-day', onlineStatus: 'online', anniversaryToday: true },
  { id: 'emp-06', firstName: 'Daniel', lastName: 'Morales', roleTitle: 'VP of Sales', department: 'sales', portalRole: 'employee', managerId: null, status: 'active', workMode: 'On-site', location: 'New York, NY', joinDate: '2020-08-24', birthDate: '02-28', baseAnnual: 185000, shiftId: 'sh-late', onlineStatus: 'online' },

  // Engineering (12 more = 13 total) - emp-07 is default Employee demo account
  { id: 'emp-07', firstName: 'Aarav', lastName: 'Sharma', roleTitle: 'Senior Frontend Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-02', status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2023-04-10', birthDate: '07-19', baseAnnual: 152000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-08', firstName: 'Sophia', lastName: 'Kim', roleTitle: 'Staff Backend Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-02', status: 'active', workMode: 'Remote', location: 'Portland, OR', joinDate: '2022-05-09', birthDate: '11-08', baseAnnual: 174000, shiftId: 'sh-flex', onlineStatus: 'online' },
  { id: 'emp-09', firstName: 'Liam', lastName: "O'Connor", roleTitle: 'Engineering Manager', department: 'engineering', portalRole: 'employee', managerId: 'emp-02', status: 'active', workMode: 'Hybrid', location: 'Boston, MA', joinDate: '2021-09-13', birthDate: '03-27', baseAnnual: 182000, shiftId: 'sh-day', onlineStatus: 'away' },
  { id: 'emp-10', firstName: 'Priya', lastName: 'Nair', roleTitle: 'Full Stack Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-09', status: 'active', workMode: 'Remote', location: 'Austin, TX', joinDate: '2023-08-01', birthDate: '06-15', baseAnnual: 136000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-11', firstName: 'Ethan', lastName: 'Brooks', roleTitle: 'DevOps Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-02', status: 'active', workMode: 'Remote', location: 'Denver, CO', joinDate: '2022-10-17', birthDate: '01-30', baseAnnual: 146000, shiftId: 'sh-flex', onlineStatus: 'online' },
  { id: 'emp-12', firstName: 'Zoe', lastName: 'Martinez', roleTitle: 'QA Automation Lead', department: 'engineering', portalRole: 'employee', managerId: 'emp-09', status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2023-02-06', birthDate: '10-05', baseAnnual: 128000, shiftId: 'sh-day', onlineStatus: 'offline' },
  { id: 'emp-13', firstName: 'Kenji', lastName: 'Watanabe', roleTitle: 'Mobile Engineer (iOS)', department: 'engineering', portalRole: 'employee', managerId: 'emp-09', status: 'on_leave', workMode: 'Remote', location: 'Los Angeles, CA', joinDate: '2022-07-11', birthDate: '04-22', baseAnnual: 148000, shiftId: 'sh-late', onlineStatus: 'offline' },
  { id: 'emp-14', firstName: 'Hannah', lastName: 'Alvarez', roleTitle: 'Data Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-08', status: 'active', workMode: 'Hybrid', location: 'Chicago, IL', joinDate: '2024-01-22', birthDate: '08-09', baseAnnual: 138000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-15', firstName: 'Omar', lastName: 'Hassan', roleTitle: 'Security Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-02', status: 'active', workMode: 'Remote', location: 'Atlanta, GA', joinDate: '2023-11-06', birthDate: '12-03', baseAnnual: 158000, shiftId: 'sh-day', onlineStatus: 'away' },
  { id: 'emp-16', firstName: 'Chloe', lastName: 'Dupont', roleTitle: 'Frontend Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-07', status: 'onboarding', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2026-12-14', birthDate: '05-19', baseAnnual: 118000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-17', firstName: 'Ravi', lastName: 'Verma', roleTitle: 'Backend Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-08', status: 'active', workMode: 'Remote', location: 'Seattle, WA', joinDate: '2024-06-03', birthDate: '02-11', baseAnnual: 132000, shiftId: 'sh-flex', onlineStatus: 'online' },
  { id: 'emp-18', firstName: 'Grace', lastName: 'Liu', roleTitle: 'Site Reliability Engineer', department: 'engineering', portalRole: 'employee', managerId: 'emp-11', status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2024-09-16', birthDate: '09-29', baseAnnual: 144000, shiftId: 'sh-hybrid', onlineStatus: 'online' },

  // Product (5 more = 6 total)
  { id: 'emp-19', firstName: 'Lucas', lastName: 'Meyer', roleTitle: 'Group Product Manager', department: 'product', portalRole: 'employee', managerId: 'emp-03', status: 'active', workMode: 'Hybrid', location: 'New York, NY', joinDate: '2022-03-28', birthDate: '07-04', baseAnnual: 164000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-20', firstName: 'Isabella', lastName: 'Rossi', roleTitle: 'Senior Product Manager', department: 'product', portalRole: 'employee', managerId: 'emp-03', status: 'active', workMode: 'Remote', location: 'Miami, FL', joinDate: '2023-05-15', birthDate: '11-26', baseAnnual: 149000, shiftId: 'sh-flex', onlineStatus: 'away' },
  { id: 'emp-21', firstName: 'Benjamin', lastName: 'Grant', roleTitle: 'Product Analyst', department: 'product', portalRole: 'employee', managerId: 'emp-19', status: 'active', workMode: 'Hybrid', location: 'New York, NY', joinDate: '2024-04-01', birthDate: '03-14', baseAnnual: 112000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-22', firstName: 'Nadia', lastName: 'Benali', roleTitle: 'Technical Product Manager', department: 'product', portalRole: 'employee', managerId: 'emp-19', status: 'on_leave', workMode: 'Remote', location: 'Boston, MA', joinDate: '2023-01-09', birthDate: '06-28', baseAnnual: 145000, shiftId: 'sh-day', onlineStatus: 'offline' },
  { id: 'emp-23', firstName: 'Owen', lastName: 'Taylor', roleTitle: 'Associate Product Manager', department: 'product', portalRole: 'employee', managerId: 'emp-20', status: 'onboarding', workMode: 'Hybrid', location: 'New York, NY', joinDate: '2026-12-08', birthDate: '10-17', baseAnnual: 98000, shiftId: 'sh-day', onlineStatus: 'online' },

  // Design (4 more = 5 total)
  { id: 'emp-24', firstName: 'Aria', lastName: 'Bennett', roleTitle: 'Lead Product Designer', department: 'design', portalRole: 'employee', managerId: 'emp-04', status: 'active', workMode: 'Remote', location: 'Seattle, WA', joinDate: '2022-08-22', birthDate: '01-12', baseAnnual: 146000, shiftId: 'sh-flex', onlineStatus: 'online' },
  { id: 'emp-25', firstName: 'Mateo', lastName: 'Silva', roleTitle: 'Design Systems Designer', department: 'design', portalRole: 'employee', managerId: 'emp-04', status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2023-07-10', birthDate: '04-06', baseAnnual: 134000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-26', firstName: 'Layla', lastName: 'Farouk', roleTitle: 'Senior UX Researcher', department: 'design', portalRole: 'employee', managerId: 'emp-24', status: 'active', workMode: 'Remote', location: 'Austin, TX', joinDate: '2023-03-06', birthDate: '08-18', baseAnnual: 129000, shiftId: 'sh-flex', onlineStatus: 'away' },
  { id: 'emp-27', firstName: 'Freya', lastName: 'Hansen', roleTitle: 'Brand & Visual Designer', department: 'design', portalRole: 'employee', managerId: 'emp-04', status: 'active', workMode: 'Hybrid', location: 'New York, NY', joinDate: '2024-02-19', birthDate: '12-09', baseAnnual: 118000, shiftId: 'sh-day', onlineStatus: 'online' },

  // Marketing (5 more = 6 total)
  { id: 'emp-28', firstName: 'Caleb', lastName: 'Wright', roleTitle: 'Growth Marketing Manager', department: 'marketing', portalRole: 'employee', managerId: 'emp-05', status: 'active', workMode: 'Hybrid', location: 'Austin, TX', joinDate: '2022-11-14', birthDate: '05-25', baseAnnual: 126000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-29', firstName: 'Mei', lastName: 'Zhou', roleTitle: 'Content Strategist', department: 'marketing', portalRole: 'employee', managerId: 'emp-05', status: 'active', workMode: 'Remote', location: 'Los Angeles, CA', joinDate: '2023-06-19', birthDate: '09-02', baseAnnual: 108000, shiftId: 'sh-flex', onlineStatus: 'online' },
  { id: 'emp-30', firstName: 'Julian', lastName: 'Price', roleTitle: 'Product Marketing Manager', department: 'marketing', portalRole: 'employee', managerId: 'emp-05', status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2024-05-06', birthDate: '02-07', baseAnnual: 132000, shiftId: 'sh-day', onlineStatus: 'offline' },
  { id: 'emp-31', firstName: 'Sienna', lastName: 'Cooper', roleTitle: 'Lifecycle Marketing Lead', department: 'marketing', portalRole: 'employee', managerId: 'emp-28', status: 'on_leave', workMode: 'Remote', location: 'Denver, CO', joinDate: '2023-09-25', birthDate: '07-23', baseAnnual: 114000, shiftId: 'sh-day', onlineStatus: 'offline' },
  { id: 'emp-32', firstName: 'Devon', lastName: 'Hayes', roleTitle: 'Events & Community Lead', department: 'marketing', portalRole: 'employee', managerId: 'emp-05', status: 'offboarding', workMode: 'On-site', location: 'Austin, TX', joinDate: '2022-04-04', birthDate: '11-15', baseAnnual: 102000, shiftId: 'sh-day', onlineStatus: 'away' },

  // Sales (5 more = 6 total)
  { id: 'emp-33', firstName: 'Gabriel', lastName: 'Santos', roleTitle: 'Enterprise Account Executive', department: 'sales', portalRole: 'employee', managerId: 'emp-06', status: 'active', workMode: 'On-site', location: 'New York, NY', joinDate: '2021-10-11', birthDate: '03-08', baseAnnual: 138000, shiftId: 'sh-late', onlineStatus: 'online' },
  { id: 'emp-34', firstName: 'Victoria', lastName: 'Reed', roleTitle: 'Solutions Engineer', department: 'sales', portalRole: 'employee', managerId: 'emp-06', status: 'active', workMode: 'Hybrid', location: 'Chicago, IL', joinDate: '2022-12-05', birthDate: '06-30', baseAnnual: 142000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-35', firstName: 'Isaac', lastName: 'Foster', roleTitle: 'Mid-Market Account Executive', department: 'sales', portalRole: 'employee', managerId: 'emp-33', status: 'active', workMode: 'Remote', location: 'Boston, MA', joinDate: '2023-10-02', birthDate: '10-21', baseAnnual: 106000, shiftId: 'sh-late', onlineStatus: 'away' },
  { id: 'emp-36', firstName: 'Ananya', lastName: 'Iyer', roleTitle: 'Customer Success Manager', department: 'sales', portalRole: 'employee', managerId: 'emp-06', status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2024-03-11', birthDate: '01-25', baseAnnual: 110000, shiftId: 'sh-hybrid', onlineStatus: 'online' },
  { id: 'emp-37', firstName: 'Trevor', lastName: 'Blake', roleTitle: 'Sales Development Rep', department: 'sales', portalRole: 'employee', managerId: 'emp-33', status: 'offboarding', workMode: 'On-site', location: 'New York, NY', joinDate: '2024-08-12', birthDate: '04-17', baseAnnual: 78000, shiftId: 'sh-day', onlineStatus: 'offline' },

  // People & Ops (3 more = 4 total)
  { id: 'emp-38', firstName: 'Claire', lastName: 'Morgan', roleTitle: 'Senior HR Business Partner', department: 'people', portalRole: 'hr', managerId: 'emp-01', status: 'active', workMode: 'Hybrid', location: 'San Francisco, CA', joinDate: '2022-06-01', birthDate: '08-12', baseAnnual: 124000, shiftId: 'sh-day', onlineStatus: 'online' },
  { id: 'emp-39', firstName: 'Tariq', lastName: 'Mansour', roleTitle: 'Talent Acquisition Lead', department: 'people', portalRole: 'hr', managerId: 'emp-01', status: 'active', workMode: 'Remote', location: 'Austin, TX', joinDate: '2023-03-20', birthDate: '12-01', baseAnnual: 118000, shiftId: 'sh-flex', onlineStatus: 'online' },
  { id: 'emp-40', firstName: 'Evelyn', lastName: 'Park', roleTitle: 'People Operations Specialist', department: 'people', portalRole: 'hr', managerId: 'emp-01', status: 'active', workMode: 'Hybrid', location: 'New York, NY', joinDate: '2024-07-08', birthDate: '05-09', baseAnnual: 92000, shiftId: 'sh-day', onlineStatus: 'online' },
];

export const EMPLOYEES: Employee[] = RAW_EMPLOYEES.map((r, i) => ({
  id: r.id,
  code: `PH-${String(101 + i).padStart(4, '0')}`,
  firstName: r.firstName,
  lastName: r.lastName,
  email: `${r.firstName.toLowerCase().replace(/[^a-z]/g, '')}.${r.lastName.toLowerCase().replace(/[^a-z]/g, '')}@peoplehub.io`,
  phone: `+1 (415) 555-${String(1200 + i * 17).slice(-4)}`,
  avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
  roleTitle: r.roleTitle,
  department: r.department,
  portalRole: r.portalRole,
  managerId: r.managerId,
  status: r.status,
  workMode: r.workMode,
  location: r.location,
  joinDate: r.joinDate,
  birthDate: r.birthDate,
  birthdayToday: r.birthdayToday,
  anniversaryToday: r.anniversaryToday,
  onlineStatus: r.onlineStatus,
  shiftId: r.shiftId,
  bio: `${r.roleTitle} driving high-trust execution across ${r.department}. Passionate about thoughtful collaboration, craft, and continuous learning.`,
  emergencyContact: `Jordan ${r.lastName} · +1 (415) 555-${String(8400 + i * 9).slice(-4)}`,
  leaveBalance: {
    annual: { total: 20, used: (i * 3) % 13 },
    sick: { total: 10, used: (i * 2) % 5 },
    casual: { total: 6, used: i % 4 },
    parental: { total: 60, used: r.id === 'emp-13' ? 18 : 0 },
  },
  salary: {
    baseAnnual: r.baseAnnual,
    bonusAnnual: Math.round(r.baseAnnual * 0.1),
    allowanceMonthly: r.department === 'sales' ? 850 : r.workMode === 'Remote' ? 600 : 450,
    deductionPct: r.baseAnnual > 150000 ? 24 : 20,
  },
  documents: [
    { id: `doc-${r.id}-1`, name: `Employment_Agreement_${r.lastName}.pdf`, category: 'Contract', uploadedAt: r.joinDate, size: '1.2 MB' },
    { id: `doc-${r.id}-2`, name: `Tax_W4_2026_${r.lastName}.pdf`, category: 'Tax', uploadedAt: '2026-01-15', size: '420 KB' },
    { id: `doc-${r.id}-3`, name: 'Government_ID_Verified.png', category: 'ID Proof', uploadedAt: r.joinDate, size: '860 KB' },
  ],
  history: [
    { id: `h-${r.id}-1`, date: r.joinDate, title: 'Joined PeopleHub', description: `Onboarded as ${r.roleTitle} in ${r.department}.`, type: 'hire' },
    { id: `h-${r.id}-2`, date: '2026-06-30', title: 'H1 Performance Review Completed', description: 'Rated Exceeds Expectations with strong cross-team impact.', type: 'review' },
    ...(i % 3 === 0 ? [{ id: `h-${r.id}-3`, date: '2026-01-10', title: 'Annual Compensation Adjustment', description: 'Merit increase of 6.5% applied to base salary.', type: 'promotion' as const }] : []),
  ],
  assets: r.department === 'engineering' || r.department === 'design'
    ? ['MacBook Pro 16" M4', 'Studio Display 27"', 'YubiKey 5C']
    : ['MacBook Air 15" M3', 'USB-C Dock', 'Security Badge'],
}));

// Generate realistic attendance records for last 10 business days + today
const RECENT_DATES = [
  '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-14', '2026-12-15',
  '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-21', TODAY,
];

export const ATTENDANCE_RECORDS: AttendanceRecord[] = (() => {
  const list: AttendanceRecord[] = [];
  RECENT_DATES.forEach((date, dIdx) => {
    EMPLOYEES.forEach((emp, eIdx) => {
      if (emp.status === 'on_leave') {
        list.push({
          id: `att-${emp.id}-${date}`,
          employeeId: emp.id,
          date,
          clockIn: null,
          clockOut: null,
          status: 'on_leave',
          workMode: emp.workMode,
          hoursWorked: 0,
          note: 'Approved leave',
        });
        return;
      }
      // Keep demo accounts synced with activeClock (initially null -> not clocked in yet today)
      if (date === TODAY && (emp.id === 'emp-01' || emp.id === 'emp-07')) {
        return;
      }
      const seed = (dIdx * 13 + eIdx * 7) % 29;
      if (seed === 0 && date !== TODAY) {
        list.push({
          id: `att-${emp.id}-${date}`,
          employeeId: emp.id,
          date,
          clockIn: null,
          clockOut: null,
          status: 'absent',
          workMode: emp.workMode,
          hoursWorked: 0,
        });
      } else if (seed === 1 || seed === 2 || seed === 17) {
        const min = 18 + (seed * 3) % 35;
        list.push({
          id: `att-${emp.id}-${date}`,
          employeeId: emp.id,
          date,
          clockIn: `09:${String(min).padStart(2, '0')}`,
          clockOut: date === TODAY ? null : '18:10',
          status: 'late',
          workMode: emp.workMode,
          hoursWorked: date === TODAY ? 4.2 : 8.1,
          note: 'Traffic / transit delay',
        });
      } else if (seed === 24 && date !== TODAY) {
        list.push({
          id: `att-${emp.id}-${date}`,
          employeeId: emp.id,
          date,
          clockIn: '09:05',
          clockOut: '13:15',
          status: 'half_day',
          workMode: emp.workMode,
          hoursWorked: 4.2,
          note: 'Personal appointment',
        });
      } else {
        const inMin = (eIdx * 3 + dIdx * 5) % 14;
        const outMin = (eIdx * 7 + dIdx * 3) % 45;
        list.push({
          id: `att-${emp.id}-${date}`,
          employeeId: emp.id,
          date,
          clockIn: `08:${String(46 + inMin).padStart(2, '0')}`,
          clockOut: date === TODAY ? null : `17:${String(15 + outMin).padStart(2, '0')}`,
          status: 'present',
          workMode: emp.workMode,
          hoursWorked: date === TODAY ? 5.4 : Number((8.1 + (outMin % 9) * 0.1).toFixed(1)),
        });
      }
    });
  });
  return list;
})();

export const LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 'lv-1', employeeId: 'emp-07', type: 'annual', startDate: '2026-12-28', endDate: '2026-12-30', days: 3, reason: 'Year-end family trip to Lake Tahoe.', status: 'pending', submittedAt: '2026-12-20T14:20:00Z' },
  { id: 'lv-2', employeeId: 'emp-10', type: 'casual', startDate: '2026-12-24', endDate: '2026-12-24', days: 1, reason: 'Travel ahead of Christmas Eve dinner.', status: 'pending', submittedAt: '2026-12-21T09:15:00Z' },
  { id: 'lv-3', employeeId: 'emp-25', type: 'sick', startDate: '2026-12-23', endDate: '2026-12-24', days: 2, reason: 'Dental surgery recovery.', status: 'pending', submittedAt: '2026-12-22T07:50:00Z' },
  { id: 'lv-4', employeeId: 'emp-34', type: 'annual', startDate: '2027-01-04', endDate: '2027-01-08', days: 5, reason: 'International family visit.', status: 'pending', submittedAt: '2026-12-19T16:40:00Z' },
  { id: 'lv-5', employeeId: 'emp-13', type: 'parental', startDate: '2026-12-08', endDate: '2026-12-30', days: 17, reason: 'Paternity bonding leave.', status: 'approved', submittedAt: '2026-11-28T11:00:00Z', reviewedBy: 'emp-01', reviewedAt: '2026-11-29T10:15:00Z', comment: 'Congratulations to you and your family, Kenji!' },
  { id: 'lv-6', employeeId: 'emp-22', type: 'annual', startDate: '2026-12-18', endDate: '2026-12-24', days: 5, reason: 'Holiday travel abroad.', status: 'approved', submittedAt: '2026-12-02T13:10:00Z', reviewedBy: 'emp-01', reviewedAt: '2026-12-03T09:00:00Z', comment: 'Approved. Handover doc looks great.' },
  { id: 'lv-7', employeeId: 'emp-31', type: 'sick', startDate: '2026-12-21', endDate: '2026-12-23', days: 3, reason: 'Flu recovery.', status: 'approved', submittedAt: '2026-12-21T06:40:00Z', reviewedBy: 'emp-38', reviewedAt: '2026-12-21T08:15:00Z', comment: 'Get well soon, Sienna.' },
  { id: 'lv-8', employeeId: 'emp-14', type: 'casual', startDate: '2026-12-10', endDate: '2026-12-11', days: 2, reason: 'Moving apartments.', status: 'rejected', submittedAt: '2026-12-08T15:00:00Z', reviewedBy: 'emp-38', reviewedAt: '2026-12-08T17:30:00Z', comment: 'Overlaps with Q4 data warehouse freeze. Please pick alternative dates.' },
  { id: 'lv-9', employeeId: 'emp-07', type: 'sick', startDate: '2026-11-12', endDate: '2026-11-12', days: 1, reason: 'Migraine rest day.', status: 'approved', submittedAt: '2026-11-12T07:10:00Z', reviewedBy: 'emp-01', reviewedAt: '2026-11-12T08:30:00Z', comment: 'Rest well.' },
  { id: 'lv-10', employeeId: 'emp-07', type: 'annual', startDate: '2026-10-05', endDate: '2026-10-07', days: 3, reason: 'Autumn hiking trip.', status: 'approved', submittedAt: '2026-09-21T10:00:00Z', reviewedBy: 'emp-01', reviewedAt: '2026-09-22T09:00:00Z', comment: 'Enjoy!' },
];

export const JOB_POSTINGS: JobPosting[] = [
  { id: 'job-1', title: 'Staff Frontend Architect', department: 'engineering', location: 'San Francisco / Remote', workMode: 'Hybrid', type: 'Full-time', salaryRange: '$175k – $210k', status: 'open', openings: 1, postedAt: '2026-11-20', description: 'Lead our React + TypeScript design system architecture and frontend performance standards across both portals.' },
  { id: 'job-2', title: 'Senior Product Designer', department: 'design', location: 'Seattle / Remote', workMode: 'Remote', type: 'Full-time', salaryRange: '$140k – $168k', status: 'open', openings: 2, postedAt: '2026-11-28', description: 'Craft intuitive B2B HR workflows and evolve our token-driven design system.' },
  { id: 'job-3', title: 'Enterprise Account Executive', department: 'sales', location: 'New York, NY', workMode: 'On-site', type: 'Full-time', salaryRange: '$130k – $160k + OTE', status: 'open', openings: 2, postedAt: '2026-12-02', description: 'Own full-cycle enterprise sales with HR leaders at 500–5,000 person organizations.' },
  { id: 'job-4', title: 'Backend Engineer (Platform)', department: 'engineering', location: 'Remote (US)', workMode: 'Remote', type: 'Full-time', salaryRange: '$145k – $175k', status: 'open', openings: 2, postedAt: '2026-12-05', description: 'Scale payroll processing, event pipelines, and multi-tenant authorization services.' },
  { id: 'job-5', title: 'People Analytics Specialist', department: 'people', location: 'Austin, TX', workMode: 'Hybrid', type: 'Full-time', salaryRange: '$115k – $138k', status: 'open', openings: 1, postedAt: '2026-12-10', description: 'Turn workforce telemetry into actionable retention, engagement, and DEI insights.' },
  { id: 'job-6', title: 'Product Marketing Lead', department: 'marketing', location: 'San Francisco, CA', workMode: 'Hybrid', type: 'Full-time', salaryRange: '$142k – $165k', status: 'paused', openings: 1, postedAt: '2026-10-15', description: 'Drive positioning, competitive intel, and major quarterly product launches.' },
];

export const CANDIDATES: Candidate[] = [
  { id: 'cand-1', jobId: 'job-1', name: 'Tessa Lind', email: 'tessa.lind@gmail.com', avatarColor: '#123C35', experienceYears: 8, stage: 'interview', rating: 4.8, source: 'Referral', appliedAt: '2026-11-26', interviewDate: '2026-12-23T17:00:00Z', interviewer: 'Marcus Chen', notes: 'Outstanding architecture depth and design-system leadership.' },
  { id: 'cand-2', jobId: 'job-1', name: 'David Kowalski', email: 'dkowalski@outlook.com', avatarColor: '#2D6A5B', experienceYears: 7, stage: 'offer', rating: 4.9, source: 'LinkedIn', appliedAt: '2026-11-22', offerAmount: 196000, offerStatus: 'sent', notes: 'Strong final panel feedback; offer sent Dec 19.' },
  { id: 'cand-3', jobId: 'job-2', name: 'Camille Laurent', email: 'camille.l@icloud.com', avatarColor: '#F2B33D', experienceYears: 6, stage: 'screening', rating: 4.4, source: 'Portfolio', appliedAt: '2026-12-12', notes: 'Refined visual craft and enterprise SaaS portfolio.' },
  { id: 'cand-4', jobId: 'job-2', name: 'Rohan Kulkarni', email: 'rohan.k@gmail.com', avatarColor: '#52796F', experienceYears: 5, stage: 'applied', rating: 4.1, source: 'Career Page', appliedAt: '2026-12-18', notes: 'Strong Figma systems background.' },
  { id: 'cand-5', jobId: 'job-3', name: 'Jordan Vance', email: 'jvance@proton.me', avatarColor: '#3A6B5C', experienceYears: 9, stage: 'interview', rating: 4.6, source: 'LinkedIn', appliedAt: '2026-12-04', interviewDate: '2026-12-24T15:30:00Z', interviewer: 'Daniel Morales', notes: 'Closed $2.4M ARR in previous role.' },
  { id: 'cand-6', jobId: 'job-4', name: 'Nora Bergman', email: 'nora.bergman@gmail.com', avatarColor: '#1E4E45', experienceYears: 6, stage: 'applied', rating: 4.2, source: 'GitHub', appliedAt: '2026-12-19', notes: 'Contributor to distributed workflow libraries.' },
  { id: 'cand-7', jobId: 'job-4', name: 'Samuel Adeyemi', email: 'sam.adeyemi@gmail.com', avatarColor: '#8A6320', experienceYears: 7, stage: 'screening', rating: 4.5, source: 'Referral', appliedAt: '2026-12-14', notes: 'Deep Postgres & Go expertise.' },
  { id: 'cand-8', jobId: 'job-5', name: 'Bianca Torres', email: 'bianca.t@yahoo.com', avatarColor: '#5E6E66', experienceYears: 4, stage: 'hired', rating: 4.7, source: 'LinkedIn', appliedAt: '2026-11-18', offerAmount: 128000, offerStatus: 'accepted', notes: 'Starts Jan 11, 2027.' },
  { id: 'cand-9', jobId: 'job-3', name: 'Kieran Walsh', email: 'kwalsh@gmail.com', avatarColor: '#254C44', experienceYears: 4, stage: 'offer', rating: 4.5, source: 'Referral', appliedAt: '2026-12-01', offerAmount: 148000, offerStatus: 'draft', notes: 'Finalizing commission accelerator terms.' },
  { id: 'cand-10', jobId: 'job-1', name: 'Felix Neumann', email: 'f.neumann@gmail.com', avatarColor: '#6C5B3E', experienceYears: 5, stage: 'rejected', rating: 3.1, source: 'Career Page', appliedAt: '2026-11-29', notes: 'Strong IC, less experience in staff-level systems design.' },
];

export const CHECKLIST_TASKS: ChecklistTask[] = [
  { id: 'chk-1', employeeId: 'emp-16', flow: 'onboarding', title: 'Upload signed offer letter & tax forms', category: 'Documents', owner: 'Maya Patel', dueDate: '2026-12-18', completed: true },
  { id: 'chk-2', employeeId: 'emp-16', flow: 'onboarding', title: 'Provision MacBook Pro 16" & YubiKey', category: 'IT & Assets', owner: 'Ethan Brooks', dueDate: '2026-12-20', completed: true },
  { id: 'chk-3', employeeId: 'emp-16', flow: 'onboarding', title: 'Grant GitHub, Linear & Figma access', category: 'Access', owner: 'Aarav Sharma', dueDate: '2026-12-22', completed: false },
  { id: 'chk-4', employeeId: 'emp-16', flow: 'onboarding', title: 'Complete Security Awareness module', category: 'Orientation', owner: 'Chloe Dupont', dueDate: '2026-12-26', completed: false },
  { id: 'chk-5', employeeId: 'emp-23', flow: 'onboarding', title: 'Verify government ID & emergency contacts', category: 'Documents', owner: 'Evelyn Park', dueDate: '2026-12-15', completed: true },
  { id: 'chk-6', employeeId: 'emp-23', flow: 'onboarding', title: 'Schedule 1:1 with Product buddy', category: 'Orientation', owner: 'Isabella Rossi', dueDate: '2026-12-23', completed: false },
  { id: 'chk-7', employeeId: 'emp-23', flow: 'onboarding', title: 'Configure SSO & analytics workspace', category: 'Access', owner: 'Ethan Brooks', dueDate: '2026-12-21', completed: false },
  { id: 'chk-8', employeeId: 'emp-32', flow: 'offboarding', title: 'Transfer community event vendor docs', category: 'Handover', owner: 'Amara Okafor', dueDate: '2026-12-24', completed: true },
  { id: 'chk-9', employeeId: 'emp-32', flow: 'offboarding', title: 'Return MacBook Air & office badge', category: 'IT & Assets', owner: 'Evelyn Park', dueDate: '2026-12-29', completed: false },
  { id: 'chk-10', employeeId: 'emp-32', flow: 'offboarding', title: 'Conduct exit interview', category: 'Documents', owner: 'Maya Patel', dueDate: '2026-12-28', completed: false },
  { id: 'chk-11', employeeId: 'emp-37', flow: 'offboarding', title: 'Reassign active CRM opportunities', category: 'Handover', owner: 'Gabriel Santos', dueDate: '2026-12-23', completed: true },
  { id: 'chk-12', employeeId: 'emp-37', flow: 'offboarding', title: 'Revoke Salesforce & Slack access', category: 'Access', owner: 'Omar Hassan', dueDate: '2026-12-30', completed: false },
];

export const PAYROLL_RUNS: PayrollRun[] = [
  { id: 'pr-2026-10', month: '2026-10', label: 'October 2026', status: 'processed', totalGross: 482400, totalDeductions: 105820, totalNet: 376580, employeeCount: 38, processedAt: '2026-10-30T18:00:00Z', processedBy: 'Maya Patel' },
  { id: 'pr-2026-11', month: '2026-11', label: 'November 2026', status: 'processed', totalGross: 489100, totalDeductions: 107240, totalNet: 381860, employeeCount: 39, processedAt: '2026-11-28T17:30:00Z', processedBy: 'Maya Patel' },
  { id: 'pr-2026-12', month: '2026-12', label: 'December 2026', status: 'review', totalGross: 498250, totalDeductions: 109420, totalNet: 388830, employeeCount: 40 },
];

export const PAYSLIPS: Payslip[] = (() => {
  const list: Payslip[] = [];
  const months = [
    { runId: 'pr-2026-10', month: '2026-10', label: 'October 2026', status: 'paid' as const, paidDate: '2026-10-30' },
    { runId: 'pr-2026-11', month: '2026-11', label: 'November 2026', status: 'paid' as const, paidDate: '2026-11-28' },
    { runId: 'pr-2026-12', month: '2026-12', label: 'December 2026', status: 'pending' as const, paidDate: undefined },
  ];
  EMPLOYEES.forEach((emp) => {
    const baseMonthly = Math.round(emp.salary.baseAnnual / 12);
    const bonusMonthly = emp.id === 'emp-07' ? 1200 : 0;
    months.forEach((m) => {
      const bonus = m.month === '2026-12' ? Math.round(emp.salary.bonusAnnual / 2) : bonusMonthly;
      const gross = baseMonthly + emp.salary.allowanceMonthly + bonus;
      const deductions = Math.round((gross * emp.salary.deductionPct) / 100);
      list.push({
        id: `ps-${emp.id}-${m.month}`,
        payrollRunId: m.runId,
        employeeId: emp.id,
        month: m.month,
        label: m.label,
        basePay: baseMonthly,
        allowances: emp.salary.allowanceMonthly,
        bonus,
        deductions,
        netPay: gross - deductions,
        status: m.status,
        paidDate: m.paidDate,
      });
    });
  });
  return list;
})();

export const EXPENSE_CLAIMS: ExpenseClaim[] = [
  { id: 'exp-1', employeeId: 'emp-07', title: 'React Conf 2026 Travel', category: 'Travel', amount: 842, date: '2026-12-14', receiptName: 'flight_receipt_sfo.pdf', description: 'Round-trip flight and airport transit.', status: 'pending', submittedAt: '2026-12-18T12:00:00Z' },
  { id: 'exp-2', employeeId: 'emp-07', title: 'Mechanical Keyboard & Wrist Rest', category: 'Equipment', amount: 219, date: '2026-11-28', receiptName: 'keychron_invoice.pdf', description: 'Home office ergonomic upgrade.', status: 'approved', comment: 'Covered under remote stipend.', submittedAt: '2026-11-29T09:10:00Z' },
  { id: 'exp-3', employeeId: 'emp-33', title: 'Client Executive Dinner', category: 'Meals', amount: 468, date: '2026-12-17', receiptName: 'dinner_nyc_1217.jpg', description: 'Enterprise renewal dinner with 4 stakeholders.', status: 'pending', submittedAt: '2026-12-19T18:30:00Z' },
  { id: 'exp-4', employeeId: 'emp-25', title: 'Figma Plugin Team License', category: 'Software', amount: 144, date: '2026-12-09', receiptName: 'plugin_annual.pdf', description: 'Annual token sync plugin subscription.', status: 'approved', comment: 'Reimbursed in Dec payroll.', submittedAt: '2026-12-10T10:00:00Z' },
  { id: 'exp-5', employeeId: 'emp-29', title: 'Copywriting Summit Pass', category: 'Training', amount: 390, date: '2026-12-02', receiptName: 'summit_ticket.pdf', description: 'Virtual conference pass for content team.', status: 'pending', submittedAt: '2026-12-04T11:20:00Z' },
  { id: 'exp-6', employeeId: 'emp-11', title: 'Gym Membership Q4', category: 'Wellness', amount: 240, date: '2026-12-01', receiptName: 'gym_q4.pdf', description: 'Quarterly fitness reimbursement.', status: 'rejected', comment: 'Please resubmit with itemized invoice.', submittedAt: '2026-12-02T14:40:00Z' },
];

export const REVIEW_CYCLES: ReviewCycle[] = [
  { id: 'cyc-2026-h2', name: 'H2 2026 Annual Review', period: 'Jul – Dec 2026', status: 'active', completionPct: 68, dueDate: '2027-01-15' },
  { id: 'cyc-2026-h1', name: 'H1 2026 Mid-Year Check-in', period: 'Jan – Jun 2026', status: 'completed', completionPct: 100, dueDate: '2026-07-10' },
  { id: 'cyc-2027-q1', name: 'Q1 2027 Goal Calibration', period: 'Jan – Mar 2027', status: 'upcoming', completionPct: 0, dueDate: '2027-02-05' },
];

export const GOALS: Goal[] = [
  { id: 'gl-1', employeeId: 'emp-07', title: 'Ship PeopleHub Design System v2', description: 'Standardize 32 accessible UI primitives with dark mode tokens.', cycle: 'H2 2026', category: 'Delivery', progress: 88, dueDate: '2026-12-30', status: 'on_track' },
  { id: 'gl-2', employeeId: 'emp-07', title: 'Cut dashboard LCP below 1.2s', description: 'Optimize bundle splitting, chart rendering, and memoization.', cycle: 'H2 2026', category: 'Quality', progress: 100, dueDate: '2026-12-10', status: 'completed' },
  { id: 'gl-3', employeeId: 'emp-07', title: 'Mentor incoming frontend hire', description: 'Pair weekly with Chloe Dupont through her first 60 days.', cycle: 'H2 2026', category: 'Leadership', progress: 45, dueDate: '2027-02-15', status: 'on_track' },
  { id: 'gl-4', employeeId: 'emp-08', title: 'Zero-downtime payroll ledger migration', description: 'Move monthly calculation pipeline to event-sourced schema.', cycle: 'H2 2026', category: 'Delivery', progress: 72, dueDate: '2027-01-10', status: 'at_risk' },
  { id: 'gl-5', employeeId: 'emp-19', title: 'Increase self-serve HR adoption to 78%', description: 'Streamline leave and expense workflows on mobile.', cycle: 'H2 2026', category: 'Growth', progress: 82, dueDate: '2026-12-31', status: 'on_track' },
  { id: 'gl-6', employeeId: 'emp-24', title: 'Complete mobile navigation usability study', description: 'Run 12 moderated sessions across employee personas.', cycle: 'H2 2026', category: 'Quality', progress: 94, dueDate: '2026-12-28', status: 'on_track' },
  { id: 'gl-7', employeeId: 'emp-33', title: 'Close $1.8M in enterprise ARR', description: 'Focus on multi-region SaaS accounts above 500 seats.', cycle: 'H2 2026', category: 'Growth', progress: 91, dueDate: '2026-12-31', status: 'on_track' },
];

export const PERFORMANCE_REVIEWS: PerformanceReview[] = [
  { id: 'rev-1', cycleId: 'cyc-2026-h2', employeeId: 'emp-07', reviewerId: 'emp-02', rating: 4.8, strengths: 'Raises the craft bar consistently and ships calm, polished interfaces ahead of schedule.', growthAreas: 'Share architectural RFCs earlier to bring backend partners along sooner.', submittedAt: '2026-12-16' },
  { id: 'rev-2', cycleId: 'cyc-2026-h2', employeeId: 'emp-08', reviewerId: 'emp-02', rating: 4.6, strengths: 'Deep ownership over reliability and thoughtful incident post-mortems.', growthAreas: 'Delegate smaller API migrations to mid-level engineers.', submittedAt: '2026-12-15' },
  { id: 'rev-3', cycleId: 'cyc-2026-h2', employeeId: 'emp-24', reviewerId: 'emp-04', rating: 4.9, strengths: 'Unrivaled empathy for users and tight collaboration with engineering.', growthAreas: 'Expand storytelling in executive product reviews.', submittedAt: '2026-12-14' },
  { id: 'rev-4', cycleId: 'cyc-2026-h2', employeeId: 'emp-33', reviewerId: 'emp-06', rating: 4.4, strengths: 'Strong consultative discovery and executive presence.', growthAreas: 'Improve CRM hygiene and weekly forecast notes.', submittedAt: '2026-12-17' },
];

export const FEEDBACK_ITEMS: FeedbackItem[] = [
  { id: 'fb-1', fromId: 'emp-24', toId: 'emp-07', type: 'praise', message: 'The motion choreography and dark-mode contrast on the new leave drawer feel genuinely world-class. Huge thanks for sweating the details!', createdAt: '2026-12-20T15:20:00Z', isPublic: true },
  { id: 'fb-2', fromId: 'emp-02', toId: 'emp-08', type: 'praise', message: 'Zero errors during the Q4 payroll dry-run. Textbook preparation and monitoring.', createdAt: '2026-12-18T11:45:00Z', isPublic: true },
  { id: 'fb-3', fromId: 'emp-01', toId: 'emp-39', type: 'praise', message: 'Cutting time-to-interview from 14 to 7 days gave our engineering pipeline huge momentum this quarter.', createdAt: '2026-12-16T09:10:00Z', isPublic: true },
  { id: 'fb-4', fromId: 'emp-07', toId: 'emp-25', type: 'coaching', message: 'Adding spacing token examples directly in Figma component descriptions will save engineers hours during handoff.', createdAt: '2026-12-14T16:00:00Z', isPublic: false },
];

export const COURSES: Course[] = [
  { id: 'crs-1', title: 'Security & Privacy Fundamentals 2026', category: 'Compliance', durationHours: 2.5, instructor: 'Omar Hassan', level: 'Beginner', mandatory: true, description: 'Annual SOC 2, phishing defense, and employee data protection essentials.', modules: 5, accent: '#123C35' },
  { id: 'crs-2', title: 'Inclusive Leadership & Coaching', category: 'Leadership', durationHours: 4, instructor: 'Maya Patel', level: 'Intermediate', mandatory: false, description: 'Run high-trust 1:1s, deliver clear feedback, and reduce bias in reviews.', modules: 6, accent: '#2D6A5B' },
  { id: 'crs-3', title: 'Accessible React & Design Systems', category: 'Engineering', durationHours: 5.5, instructor: 'Aarav Sharma', level: 'Advanced', mandatory: false, description: 'WCAG AA contrast, keyboard navigation, ARIA patterns, and token architecture.', modules: 8, accent: '#F2B33D' },
  { id: 'crs-4', title: 'Product Discovery Interviews', category: 'Product', durationHours: 3, instructor: 'Elena Rostova', level: 'Intermediate', mandatory: false, description: 'Conduct unbiased user research and translate signal into roadmap bets.', modules: 4, accent: '#52796F' },
  { id: 'crs-5', title: 'Design Token Architecture in Figma', category: 'Design', durationHours: 3.5, instructor: 'Mateo Silva', level: 'Intermediate', mandatory: false, description: 'Structure semantic variables for multi-theme SaaS products.', modules: 5, accent: '#8A6320' },
  { id: 'crs-6', title: 'Sustainable Focus & Burnout Prevention', category: 'Wellbeing', durationHours: 1.5, instructor: 'Claire Morgan', level: 'Beginner', mandatory: false, description: 'Practical habits for deep work, async communication, and true disconnection.', modules: 3, accent: '#2E6A5B' },
];

export const ENROLLMENTS: Enrollment[] = [
  { id: 'enr-1', courseId: 'crs-1', employeeId: 'emp-07', progress: 100, status: 'completed', enrolledAt: '2026-10-01', completedAt: '2026-10-12', dueDate: '2026-12-31' },
  { id: 'enr-2', courseId: 'crs-2', employeeId: 'emp-07', progress: 65, status: 'in_progress', enrolledAt: '2026-11-10', dueDate: '2027-01-31' },
  { id: 'enr-3', courseId: 'crs-6', employeeId: 'emp-07', progress: 25, status: 'in_progress', enrolledAt: '2026-12-05', dueDate: '2027-02-15' },
  { id: 'enr-4', courseId: 'crs-1', employeeId: 'emp-16', progress: 40, status: 'in_progress', enrolledAt: '2026-12-14', dueDate: '2027-01-14' },
  { id: 'enr-5', courseId: 'crs-1', employeeId: 'emp-23', progress: 0, status: 'assigned', enrolledAt: '2026-12-08', dueDate: '2027-01-08' },
  { id: 'enr-6', courseId: 'crs-3', employeeId: 'emp-10', progress: 100, status: 'completed', enrolledAt: '2026-09-12', completedAt: '2026-10-20', dueDate: '2026-12-15' },
  { id: 'enr-7', courseId: 'crs-5', employeeId: 'emp-24', progress: 80, status: 'in_progress', enrolledAt: '2026-11-18', dueDate: '2027-01-20' },
  { id: 'enr-8', courseId: 'crs-4', employeeId: 'emp-21', progress: 100, status: 'completed', enrolledAt: '2026-10-05', completedAt: '2026-11-04', dueDate: '2026-12-01' },
];

export const TICKETS: Ticket[] = [
  {
    id: 'tkt-1042',
    employeeId: 'emp-07',
    subject: 'Update direct deposit bank account',
    category: 'Payroll',
    priority: 'medium',
    status: 'in_progress',
    description: 'I switched checking accounts and want to ensure my January 2027 payslip deposits correctly.',
    createdAt: '2026-12-19T10:15:00Z',
    updatedAt: '2026-12-20T14:20:00Z',
    assigneeId: 'emp-40',
    responses: [
      { id: 'tr-1', senderId: 'emp-40', message: 'Hi Aarav! We received your request. Please upload a voided check in My Documents and we will finalize before Dec 28.', createdAt: '2026-12-20T14:20:00Z' },
    ],
  },
  {
    id: 'tkt-1043',
    employeeId: 'emp-26',
    subject: 'USB-C dock flickering on external monitor',
    category: 'IT Support',
    priority: 'high',
    status: 'open',
    description: 'External 4K display loses signal every 20 minutes after latest macOS update.',
    createdAt: '2026-12-21T08:40:00Z',
    updatedAt: '2026-12-21T08:40:00Z',
    assigneeId: 'emp-11',
    responses: [],
  },
  {
    id: 'tkt-1044',
    employeeId: 'emp-35',
    subject: 'Carryover policy for unused annual leave',
    category: 'Leave & Policy',
    priority: 'low',
    status: 'resolved',
    description: 'Confirming whether up to 5 unused days carry over into 2027 automatically.',
    createdAt: '2026-12-14T13:00:00Z',
    updatedAt: '2026-12-15T11:30:00Z',
    assigneeId: 'emp-38',
    responses: [
      { id: 'tr-2', senderId: 'emp-38', message: 'Yes! Up to 5 unused annual leave days automatically roll over on Jan 1.', createdAt: '2026-12-15T11:30:00Z' },
    ],
  },
];

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Year-End Holiday Schedule & Recharge Day',
    body: 'All offices will be closed on Dec 25 and Dec 31 for our Company Recharge Day. Please finish expense submissions by Dec 23 so Finance can include them in the December run.',
    authorId: 'emp-01',
    category: 'Company',
    pinned: true,
    createdAt: '2026-12-18T09:00:00Z',
    acknowledgedBy: ['emp-01', 'emp-02', 'emp-07', 'emp-08', 'emp-19', 'emp-24'],
  },
  {
    id: 'ann-2',
    title: 'H2 2026 Performance Review Window is Open',
    body: 'Self-reflections and peer nominations are due by January 15, 2027. Visit the Performance section to update your goals and submit feedback.',
    authorId: 'emp-38',
    category: 'Policy',
    pinned: true,
    createdAt: '2026-12-15T11:30:00Z',
    acknowledgedBy: ['emp-01', 'emp-02', 'emp-03', 'emp-07'],
  },
  {
    id: 'ann-3',
    title: 'Happy Birthday Elena & Happy 5-Year Anniversary Amara! 🎉',
    body: 'Join us in #general to celebrate Elena Rostova’s birthday and Amara Okafor’s 5 incredible years leading PeopleHub’s growth story.',
    authorId: 'emp-01',
    category: 'Celebration',
    pinned: false,
    createdAt: '2026-12-22T08:00:00Z',
    acknowledgedBy: ['emp-01', 'emp-04', 'emp-05'],
  },
];

export const POLICY_DOCS: PolicyDoc[] = [
  {
    id: 'pol-1',
    title: 'Hybrid & Remote Work Policy',
    category: 'Remote Work',
    version: 'v3.2',
    updatedAt: '2026-10-01',
    summary: 'Guidelines for flexible work arrangements, home office stipends, and core collaboration hours.',
    readTime: '4 min read',
    sections: [
      { heading: 'Core Hours', content: 'All teams overlap between 10:00 AM and 2:00 PM PT for live collaboration and pairing, while keeping mornings and late afternoons meeting-light.' },
      { heading: 'Home Office Stipend', content: 'Every full-time employee receives a $1,000 onboarding setup stipend plus $50/month for high-speed internet.' },
    ],
  },
  {
    id: 'pol-2',
    title: 'Leave & Time-Off Handbook',
    category: 'HR',
    version: 'v4.0',
    updatedAt: '2026-11-12',
    summary: 'Annual, sick, casual, and parental leave entitlements, carryover rules, and approval SLAs.',
    readTime: '5 min read',
    sections: [
      { heading: 'Annual Leave', content: 'Full-time employees accrue 20 paid vacation days per year. Up to 5 unused days carry over into the next calendar year automatically.' },
      { heading: 'Parental Leave', content: '12 weeks of fully paid parental leave for all new parents, takeable flexibly within the first 12 months.' },
    ],
  },
  {
    id: 'pol-3',
    title: 'Expense & Travel Reimbursement',
    category: 'Finance',
    version: 'v2.4',
    updatedAt: '2026-09-18',
    summary: 'Approval limits, receipt requirements, and monthly reimbursement payout schedule.',
    readTime: '3 min read',
    sections: [
      { heading: 'Receipts', content: 'Itemized receipts are required for all claims over $25. Approved claims before the 23rd are paid with the same month’s payroll.' },
      { heading: 'Travel', content: 'Book flights at least 14 days in advance when possible. Daily meal per-diem is $85 domestic and $110 international.' },
    ],
  },
  {
    id: 'pol-4',
    title: 'Information Security & Acceptable Use',
    category: 'Security',
    version: 'v5.1',
    updatedAt: '2026-12-01',
    summary: 'Device encryption, SSO, password management, and handling confidential employee data.',
    readTime: '6 min read',
    sections: [
      { heading: 'Access Control', content: 'SSO and hardware MFA keys are mandatory for all production systems, payroll portals, and customer databases.' },
    ],
  },
];

export const CHAT_CHANNELS: ChatChannel[] = [
  { id: 'ch-general', name: 'general', type: 'channel', description: 'Company-wide conversation, shoutouts, and daily wins.', memberIds: EMPLOYEES.map((e) => e.id), unreadCount: 2, pinnedMessageIds: ['msg-2'] },
  { id: 'ch-announcements', name: 'announcements', type: 'channel', description: 'Official updates from People & Leadership (HR posting only).', hrOnlyPost: true, memberIds: EMPLOYEES.map((e) => e.id), unreadCount: 1, pinnedMessageIds: ['msg-1'] },
  { id: 'ch-engineering', name: 'engineering', type: 'channel', department: 'engineering', description: 'Architecture reviews, releases, and dev chatter.', memberIds: EMPLOYEES.filter((e) => e.department === 'engineering' || e.portalRole === 'hr').map((e) => e.id), unreadCount: 3, pinnedMessageIds: [] },
  { id: 'ch-product', name: 'product', type: 'channel', department: 'product', description: 'Roadmap notes, customer signal, and launches.', memberIds: EMPLOYEES.filter((e) => e.department === 'product' || e.portalRole === 'hr').map((e) => e.id), unreadCount: 0, pinnedMessageIds: [] },
  { id: 'ch-design', name: 'design', type: 'channel', department: 'design', description: 'Design critiques, tokens, and visual inspiration.', memberIds: EMPLOYEES.filter((e) => e.department === 'design' || e.portalRole === 'hr').map((e) => e.id), unreadCount: 1, pinnedMessageIds: [] },
  { id: 'ch-marketing', name: 'marketing', type: 'channel', department: 'marketing', description: 'Campaigns, content calendar, and event prep.', memberIds: EMPLOYEES.filter((e) => e.department === 'marketing' || e.portalRole === 'hr').map((e) => e.id), unreadCount: 0, pinnedMessageIds: [] },
  { id: 'ch-sales', name: 'sales', type: 'channel', department: 'sales', description: 'Enterprise deals, wins, and playbooks.', memberIds: EMPLOYEES.filter((e) => e.department === 'sales' || e.portalRole === 'hr').map((e) => e.id), unreadCount: 0, pinnedMessageIds: [] },
  { id: 'ch-people', name: 'people-ops', type: 'channel', department: 'people', description: 'Hiring coordination, onboarding, and culture.', memberIds: EMPLOYEES.filter((e) => e.department === 'people').map((e) => e.id), unreadCount: 0, pinnedMessageIds: [] },
  // Direct messages — strictly 2-person pairs (fixes duplicate Maya Patel bug for Employee portal)
  { id: 'dm-maya-aarav', name: 'Maya & Aarav', type: 'dm', memberIds: ['emp-01', 'emp-07'], unreadCount: 1, pinnedMessageIds: [] },
  { id: 'dm-marcus-aarav', name: 'Marcus & Aarav', type: 'dm', memberIds: ['emp-02', 'emp-07'], unreadCount: 0, pinnedMessageIds: [] },
  { id: 'dm-aria-aarav', name: 'Aria & Aarav', type: 'dm', memberIds: ['emp-24', 'emp-07'], unreadCount: 0, pinnedMessageIds: [] },
  { id: 'dm-maya-marcus', name: 'Maya & Marcus', type: 'dm', memberIds: ['emp-01', 'emp-02'], unreadCount: 0, pinnedMessageIds: [] },
];

export const CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    channelId: 'ch-announcements',
    senderId: 'emp-01',
    text: 'Welcome to the PeopleHub winter update! 🎄 Reminder that Dec 25 & Dec 31 are company-wide holidays. Please submit any pending expenses by tomorrow so Finance can include them in the December run.',
    createdAt: '2026-12-21T16:10:00Z',
    reactions: [
      { emoji: '🎉', userIds: ['emp-02', 'emp-03', 'emp-07', 'emp-24'] },
      { emoji: '👍', userIds: ['emp-08', 'emp-19', 'emp-33'] },
    ],
    attachments: [{ name: 'Holiday_Schedule_2026_2027.pdf', size: '640 KB', type: 'pdf' }],
    replies: [
      { id: 'rep-1', senderId: 'emp-07', text: 'Thank you @Maya Patel! Submitted my conference receipt already.', createdAt: '2026-12-21T16:28:00Z' },
    ],
    pinned: true,
  },
  {
    id: 'msg-2',
    channelId: 'ch-general',
    senderId: 'emp-01',
    text: 'Huge birthday love to @Elena Rostova 🎂 and a massive 5-year anniversary cheer for @Amara Okafor! Drop a reaction or note below ✨',
    createdAt: '2026-12-22T08:15:00Z',
    reactions: [
      { emoji: '🎂', userIds: ['emp-02', 'emp-04', 'emp-07', 'emp-24', 'emp-28'] },
      { emoji: '❤️', userIds: ['emp-03', 'emp-05', 'emp-09'] },
      { emoji: '🚀', userIds: ['emp-19', 'emp-33'] },
    ],
    replies: [
      { id: 'rep-2', senderId: 'emp-03', text: 'Thank you everyone! Feeling super lucky to build with this team 💜', createdAt: '2026-12-22T08:32:00Z' },
      { id: 'rep-3', senderId: 'emp-05', text: '5 years flew by! Grateful for all of you.', createdAt: '2026-12-22T08:40:00Z' },
    ],
    pinned: true,
  },
  {
    id: 'msg-3',
    channelId: 'ch-general',
    senderId: 'emp-04',
    text: 'Quick poll for our January hybrid offsite lunch spot — vote below!',
    createdAt: '2026-12-22T09:05:00Z',
    reactions: [{ emoji: '😋', userIds: ['emp-07', 'emp-25'] }],
    poll: {
      question: 'Where should we host the January team lunch?',
      options: [
        { id: 'opt-1', text: 'Ramen Nagi (SoMa)', votes: ['emp-02', 'emp-07', 'emp-12', 'emp-25'] },
        { id: 'opt-2', text: 'Mediterranean Mezze Bar', votes: ['emp-01', 'emp-04', 'emp-24'] },
        { id: 'opt-3', text: 'Wood-fired Pizza Patio', votes: ['emp-03', 'emp-09'] },
      ],
    },
    replies: [],
  },
  {
    id: 'msg-4',
    channelId: 'ch-engineering',
    senderId: 'emp-02',
    text: 'Design System v2 rollout hit 88% today. Shoutout to @Aarav Sharma and @Mateo Silva for the silky dark-mode tokens.',
    createdAt: '2026-12-22T10:12:00Z',
    reactions: [{ emoji: '🔥', userIds: ['emp-07', 'emp-08', 'emp-10', 'emp-25'] }],
    attachments: [{ name: 'lighthouse_perf_report.png', size: '312 KB', type: 'image' }],
    replies: [],
  },
  {
    id: 'msg-5',
    channelId: 'ch-engineering',
    senderId: 'emp-08',
    text: 'Payroll dry-run finished in 4.2s across all 40 profiles with zero drift. Deploying migration behind feature flag tomorrow morning.',
    createdAt: '2026-12-22T11:20:00Z',
    reactions: [{ emoji: '🙌', userIds: ['emp-01', 'emp-02', 'emp-11'] }],
    replies: [],
  },
  {
    id: 'msg-6',
    channelId: 'ch-design',
    senderId: 'emp-24',
    text: 'Sharing the latest mobile bottom-nav exploration for feedback before Friday’s critique.',
    createdAt: '2026-12-22T09:50:00Z',
    reactions: [{ emoji: '✨', userIds: ['emp-04', 'emp-25'] }],
    attachments: [{ name: 'mobile_nav_v3_specs.pdf', size: '1.8 MB', type: 'pdf' }],
    replies: [],
  },
  {
    id: 'msg-7',
    channelId: 'dm-maya-aarav',
    senderId: 'emp-01',
    text: 'Hey Aarav! Saw your year-end leave request for Dec 28–30. Everything looks great — just checking if Chloe has her repo access ready before you head out?',
    createdAt: '2026-12-22T11:05:00Z',
    reactions: [{ emoji: '👍', userIds: ['emp-07'] }],
    replies: [],
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  { id: 'act-1', actorId: 'emp-07', action: 'submitted a leave request for', target: 'Dec 28 – Dec 30', category: 'leave', createdAt: '2026-12-22T12:15:00Z' },
  { id: 'act-2', actorId: 'emp-39', action: 'moved David Kowalski to', target: 'Offer stage', category: 'recruitment', createdAt: '2026-12-22T11:40:00Z' },
  { id: 'act-3', actorId: 'emp-01', action: 'prepared December 2026 payroll for', target: 'Review', category: 'payroll', createdAt: '2026-12-22T10:25:00Z' },
  { id: 'act-4', actorId: 'emp-33', action: 'submitted an expense claim of', target: '$468 (Meals)', category: 'expense', createdAt: '2026-12-22T09:30:00Z' },
  { id: 'act-5', actorId: 'emp-16', action: 'completed onboarding task', target: 'Provision MacBook Pro', category: 'employee', createdAt: '2026-12-21T16:50:00Z' },
  { id: 'act-6', actorId: 'emp-10', action: 'completed course', target: 'Accessible React & Design Systems', category: 'training', createdAt: '2026-12-21T14:10:00Z' },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'not-1', title: '4 Pending Leave Requests', message: 'Aarav, Priya, Mateo & Victoria are awaiting approval.', type: 'warning', audience: 'hr', read: false, createdAt: '2026-12-22T11:30:00Z', route: 'leave' },
  { id: 'not-2', title: 'December Payroll Ready', message: 'Review totals ($498,250 gross) before finalizing payout.', type: 'info', audience: 'hr', read: false, createdAt: '2026-12-22T10:20:00Z', route: 'payroll' },
  { id: 'not-3', title: 'Celebration Today 🎉', message: 'Elena Rostova’s birthday & Amara Okafor’s 5-year anniversary!', type: 'success', audience: 'all', read: false, createdAt: '2026-12-22T08:00:00Z', route: 'chat' },
  { id: 'not-4', title: 'Ticket Reply Received', message: 'Evelyn Park replied to your direct deposit ticket #tkt-1042.', type: 'info', audience: 'emp-07', read: false, createdAt: '2026-12-20T14:20:00Z', route: 'tickets' },
  { id: 'not-5', title: 'H2 Review Due Jan 15', message: 'Your goals are 78% complete. Update progress before calibration.', type: 'warning', audience: 'emp-07', read: false, createdAt: '2026-12-19T09:00:00Z', route: 'performance' },
];

export const INITIAL_SETTINGS: CompanySettings = {
  companyName: 'PeopleHub',
  tagline: 'Calm, connected HR for high-trust teams',
  timezone: 'America/Los_Angeles (PT)',
  currency: 'USD',
  workWeek: 'Monday – Friday',
  fiscalYearStart: 'January',
  autoApproveShortLeave: false,
  requireExpenseReceipts: true,
  emailDigestEnabled: true,
  ssoEnabled: true,
  permissions: [
    { module: 'Employee Directory', hrAdmin: { view: true, create: true, edit: true, delete: true, approve: true }, employee: { view: true, create: false, edit: false, delete: false, approve: false } },
    { module: 'Attendance & Shifts', hrAdmin: { view: true, create: true, edit: true, delete: false, approve: true }, employee: { view: true, create: true, edit: false, delete: false, approve: false } },
    { module: 'Leave Management', hrAdmin: { view: true, create: true, edit: true, delete: true, approve: true }, employee: { view: true, create: true, edit: true, delete: false, approve: false } },
    { module: 'Payroll & Compensation', hrAdmin: { view: true, create: true, edit: true, delete: false, approve: true }, employee: { view: true, create: false, edit: false, delete: false, approve: false } },
    { module: 'Recruitment Pipeline', hrAdmin: { view: true, create: true, edit: true, delete: true, approve: true }, employee: { view: false, create: false, edit: false, delete: false, approve: false } },
    { module: 'Announcements Channel', hrAdmin: { view: true, create: true, edit: true, delete: true, approve: true }, employee: { view: true, create: false, edit: false, delete: false, approve: false } },
    { module: 'Helpdesk & Tickets', hrAdmin: { view: true, create: true, edit: true, delete: false, approve: true }, employee: { view: true, create: true, edit: false, delete: false, approve: false } },
  ],
};

// Chart data for Overview analytics
export const HIRING_TREND_DATA = [
  { month: 'Jul', hires: 3, exits: 1, headcount: 34 },
  { month: 'Aug', hires: 2, exits: 0, headcount: 36 },
  { month: 'Sep', hires: 1, exits: 1, headcount: 36 },
  { month: 'Oct', hires: 3, exits: 1, headcount: 38 },
  { month: 'Nov', hires: 2, exits: 1, headcount: 39 },
  { month: 'Dec', hires: 2, exits: 1, headcount: 40 },
];

export const WEEKLY_ATTENDANCE_DATA = [
  { day: 'Mon', present: 33, late: 3, leave: 4 },
  { day: 'Tue', present: 35, late: 2, leave: 3 },
  { day: 'Wed', present: 34, late: 3, leave: 3 },
  { day: 'Thu', present: 32, late: 4, leave: 4 },
  { day: 'Fri', present: 34, late: 3, leave: 3 },
];

export const SIMULATED_REPLIES: Record<string, string[]> = {
  'ch-general': [
    'Love that update — thanks for sharing!',
    'Count me in! That sounds awesome.',
    'Good catch! Adding this to our weekly recap.',
  ],
  'ch-engineering': [
    'Checking the PR right now, looks super clean so far.',
    'Latency numbers look awesome! Nice work.',
    'Let’s sync for 5 mins after standup to finalize.',
  ],
  'ch-design': [
    'Really crisp hierarchy here — dark mode balance feels spot on.',
    'Dropping a couple Figma notes in a moment!',
  ],
  default: [
    'Got it — thanks for the heads up!',
    'Sounds good, I’ll follow up shortly.',
    'Appreciate you flagging this!',
  ],
};
