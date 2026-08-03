import React, {
  useState, useReducer, useEffect, useCallback, useMemo, useRef, createContext, useContext
} from 'react';
import ReactDOM from 'react-dom';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import {
  Users, User, UserCheck, UserX, Award, TrendingUp, Calendar, Clock, Star, Zap,
  Target, CheckCircle, Circle, AlertCircle, Bell, Moon, Sun, ChevronDown,
  ChevronRight, ChevronLeft, Search, Filter, Plus, Edit2, Trash2, Eye, Send,
  Heart, Shield, Trophy, Flame, BarChart2, Settings, Menu, X, Check,
  ArrowUp, ArrowDown, Minus, MessageSquare, Gift, Briefcase, Home, List,
  Activity, ThumbsUp, BookOpen, LogOut, Lock, DollarSign, Sparkles, ShoppingBag,
  FileText
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// UTILITIES & DEFS
// ═══════════════════════════════════════════════════════════
const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
};
const clamp = (val, min = 0, max = 100) => Math.min(max, Math.max(min, Number(val) || 0));
const getDaysLeft = (dueDateStr) => {
  const due = new Date(dueDateStr);
  const now = new Date();
  const diff = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
  return diff;
};
const getLevel = (points) => {
  const p = Number(points) || 0;
  if (p < 200) return { name: 'Rookie', color: '#94a3b8', bg: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300', next: 200, prev: 0 };
  if (p < 500) return { name: 'Rising Star', color: '#3b82f6', bg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300', next: 500, prev: 200 };
  if (p < 1000) return { name: 'Performer', color: '#10b981', bg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', next: 1000, prev: 500 };
  if (p < 2000) return { name: 'Expert', color: '#6366f1', bg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300', next: 2000, prev: 1000 };
  if (p < 5000) return { name: 'Champion', color: '#8b5cf6', bg: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300', next: 5000, prev: 2000 };
  return { name: 'Legend', color: '#f59e0b', bg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300', next: Infinity, prev: 5000 };
};
const BADGE_DEFS = [
  { id: '🎯', name: 'First Task', desc: 'Complete your first task' },
  { id: '⚡', name: 'Speed Demon', desc: '3 tasks in a day' },
  { id: '🔥', name: 'On Fire', desc: '7-day streak' },
  { id: '🏆', name: 'Top Performer', desc: 'Ranked #1' },
  { id: '🤝', name: 'Team Player', desc: '10 kudos given' },
  { id: '💎', name: 'Diamond', desc: 'Reach Legend level' },
  { id: '🌟', name: 'Early Bird', desc: 'Submit before deadline 5x' },
  { id: '📈', name: 'Growth Hacker', desc: 'Improve score 3 months in a row' },
];
const PRIORITY_CONFIG = {
  high: { label: 'High', cls: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' },
  medium: { label: 'Medium', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' },
  low: { label: 'Low', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' },
};
const STATUS_CONFIG = {
  completed: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' },
  'in-progress': { label: 'In Progress', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' },
  pending: { label: 'Pending', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
  overdue: { label: 'Overdue', cls: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' },
};

const VOUCHER_LIST = [
  { id: 'v-perk-1', title: 'Work From Home Day Pass', cost: 200, category: 'Company Perk', desc: 'Allows you to work remotely on any scheduled in-office day', provider: 'AuraHR Operations', img: '🏠' },
  { id: 'v-perk-2', title: 'Late Clock-in Pass (2 Hours)', cost: 150, category: 'Company Perk', desc: 'Arrive up to 2 hours late without any attendance impact', provider: 'AuraHR Operations', img: '⏰' },
  { id: 'v-perk-3', title: 'Free Friday Coffee Card', cost: 80, category: 'Company Perk', desc: 'Complimentary premium espresso or brew from cafeteria', provider: 'Aura Cafeteria', img: '☕' },
  { id: 'v-perk-4', title: 'Mental Health Wellness Day', cost: 1000, category: 'Company Perk', desc: '1 fully paid wellness day off to recharge', provider: 'AuraHR Executive', img: '🧘' },
  { id: 'v-travel-1', title: 'Wanderlust Weekend Staycation', cost: 600, category: 'Travel', desc: '₹10,000 discount on premium resort stays', provider: 'MakeMyTrip', img: '✈️' },
  { id: 'v-travel-2', title: 'Flight Ticket Gift Voucher', cost: 1200, category: 'Travel', desc: '₹20,000 off domestic/international flights', provider: 'EaseMyTrip', img: '✈️' },
  { id: 'v-food-1', title: 'Gourmet Dining Experience Card', cost: 300, category: 'Food & Drinks', desc: 'Complimentary 3-course dinner for two', provider: 'Zomato Gold', img: '🍔' },
  { id: 'v-food-2', title: 'Premium Coffee Annual Pass', cost: 150, category: 'Food & Drinks', desc: '10 custom handcrafted beverages free', provider: 'Starbucks', img: '☕' },
  { id: 'v-tech-1', title: 'Active Noise Cancelling Earbuds', cost: 2000, category: 'Tech', desc: 'Redeem for signature high-fidelity audio gear', provider: 'Sony Store', img: '🎧' },
  { id: 'v-tech-2', title: 'Amazon Shopping Gift Card', cost: 800, category: 'Tech', desc: '₹8,000 store gift card credits', provider: 'Amazon Pay', img: '🛒' },
  { id: 'v-wellness-1', title: 'Luxury Spa Retreat Voucher', cost: 500, category: 'Wellness', desc: '90-minute full-body aromatherapy session', provider: 'O2 Spa Wellness', img: '🧘' },
  { id: 'v-wellness-2', title: 'Annual Premium Fitness Access', cost: 1500, category: 'Wellness', desc: '12 months unlimited gym & health classes', provider: 'Cult.fit Premium', img: '💪' },
];


// ═══════════════════════════════════════════════════════════
// INITIAL MOCK DATA STORE
// ═══════════════════════════════════════════════════════════
function createInitialData() {
  const employees = [
    // Admin
    {
      id: 'admin-1', name: 'Priya Sharma', role: 'admin', team: null, department: 'Executive',
      email: 'priya@aura.co', avatar: { initials: 'PS', color: '#6366f1' },
      joinDate: '2020-01-15', status: 'active',
      performance: { score: 95, tasksCompleted: 0, tasksTotal: 0, attendance: 98, punctuality: 97, monthlyScores: [90, 92, 93, 94, 95, 95] },
      gamification: { points: 0, badges: ['🏆'], streak: 30, rank: 1 },
      recentActivity: [{ id: 'a1', date: '2026-05-24', action: 'Posted Announcement: Q2 Review', points: 0 }],
      salary: 150000, skills: ['Leadership', 'HR Strategy', 'Compliance'],
    },
    // Team Leaders
    {
      id: 'tl-1', name: 'Rohan Kapoor', role: 'teamlead', team: 'team-1', department: 'Engineering',
      email: 'rohan@aura.co', avatar: { initials: 'RK', color: '#0ea5e9' },
      joinDate: '2021-06-01', status: 'active',
      performance: { score: 90, tasksCompleted: 18, tasksTotal: 20, attendance: 96, punctuality: 94, monthlyScores: [84, 86, 87, 89, 90, 90] },
      gamification: { points: 1900, badges: ['🎯', '🏆', '🔥'], streak: 16, rank: 4 },
      recentActivity: [
        { id: 'a2', date: '2026-05-23', action: 'Completed task: Sprint Planning', points: 25 },
        { id: 'a3', date: '2026-05-22', action: 'Sent Kudos to Arjun Mehta', points: 0 },
      ],
      salary: 120000, skills: ['React', 'Node.js', 'Team Management', 'Agile'],
    },
    {
      id: 'tl-2', name: 'Sneha Patel', role: 'teamlead', team: 'team-2', department: 'Design',
      email: 'sneha@aura.co', avatar: { initials: 'SP', color: '#ec4899' },
      joinDate: '2021-09-15', status: 'active',
      performance: { score: 88, tasksCompleted: 16, tasksTotal: 18, attendance: 95, punctuality: 93, monthlyScores: [82, 84, 85, 87, 88, 88] },
      gamification: { points: 1650, badges: ['🎯', '🔥', '🌟'], streak: 13, rank: 6 },
      recentActivity: [
        { id: 'a4', date: '2026-05-23', action: 'Assigned task: UI Revamp', points: 0 },
      ],
      salary: 110000, skills: ['Figma', 'UX Research', 'Prototyping', 'Leadership'],
    },
    {
      id: 'tl-3', name: 'Dev Nair', role: 'teamlead', team: 'team-3', department: 'Marketing',
      email: 'dev@aura.co', avatar: { initials: 'DN', color: '#f97316' },
      joinDate: '2021-03-20', status: 'active',
      performance: { score: 93, tasksCompleted: 20, tasksTotal: 22, attendance: 97, punctuality: 96, monthlyScores: [87, 89, 90, 92, 93, 93] },
      gamification: { points: 2100, badges: ['🎯', '🏆', '🔥', '📈'], streak: 20, rank: 3 },
      recentActivity: [
        { id: 'a5', date: '2026-05-24', action: 'Completed task: Q2 Campaign Launch', points: 50 },
      ],
      salary: 115000, skills: ['Digital Marketing', 'SEO', 'Analytics', 'Content Strategy'],
    },
    // Team 1 - Engineering
    {
      id: 'emp-1', name: 'Arjun Mehta', role: 'employee', team: 'team-1', department: 'Engineering',
      email: 'arjun@aura.co', avatar: { initials: 'AM', color: '#6366f1' },
      joinDate: '2023-03-15', status: 'active',
      performance: { score: 87, tasksCompleted: 24, tasksTotal: 28, attendance: 94, punctuality: 91, monthlyScores: [78, 82, 85, 87, 89, 87] },
      gamification: { points: 1240, badges: ['🎯', '⚡', '🔥'], streak: 12, rank: 8 },
      recentActivity: [
        { id: 'a6', date: '2026-05-24', action: 'Completed task: API Integration', points: 25 },
        { id: 'a7', date: '2026-05-22', action: 'Received Kudos from Rohan Kapoor', points: 15 },
      ],
      salary: 85000, skills: ['React', 'Node.js', 'AWS', 'PostgreSQL'],
    },
    {
      id: 'emp-2', name: 'Priti Joshi', role: 'employee', team: 'team-1', department: 'Engineering',
      email: 'priti@aura.co', avatar: { initials: 'PJ', color: '#8b5cf6' },
      joinDate: '2022-11-01', status: 'active',
      performance: { score: 92, tasksCompleted: 30, tasksTotal: 32, attendance: 97, punctuality: 95, monthlyScores: [85, 87, 88, 90, 92, 92] },
      gamification: { points: 1850, badges: ['🎯', '🔥', '🏆', '🌟'], streak: 18, rank: 5 },
      recentActivity: [
        { id: 'a9', date: '2026-05-24', action: 'Completed task: Database Schema', points: 50 },
      ],
      salary: 90000, skills: ['Python', 'Django', 'PostgreSQL', 'Docker'],
    },
    {
      id: 'emp-3', name: 'Karan Singh', role: 'employee', team: 'team-1', department: 'Engineering',
      email: 'karan@aura.co', avatar: { initials: 'KS', color: '#14b8a6' },
      joinDate: '2024-01-10', status: 'active',
      performance: { score: 73, tasksCompleted: 14, tasksTotal: 20, attendance: 88, punctuality: 85, monthlyScores: [65, 68, 70, 72, 73, 73] },
      gamification: { points: 620, badges: ['🎯'], streak: 3, rank: 12 },
      recentActivity: [
        { id: 'a11', date: '2026-05-21', action: 'Completed task: Unit Tests', points: 10 },
      ],
      salary: 70000, skills: ['Java', 'Spring Boot', 'MySQL'],
    },
    {
      id: 'emp-4', name: 'Meera Nair', role: 'employee', team: 'team-1', department: 'Engineering',
      email: 'meera@aura.co', avatar: { initials: 'MN', color: '#f43f5e' },
      joinDate: '2023-08-20', status: 'on-leave',
      performance: { score: 68, tasksCompleted: 12, tasksTotal: 18, attendance: 82, punctuality: 80, monthlyScores: [60, 62, 65, 68, 70, 68] },
      gamification: { points: 480, badges: ['🎯'], streak: 0, rank: 14 },
      recentActivity: [
        { id: 'a12', date: '2026-05-15', action: 'Completed task: Frontend Bug Fix', points: 10 },
      ],
      salary: 72000, skills: ['Angular', 'TypeScript', 'SCSS'],
    },
    // Team 2 - Design
    {
      id: 'emp-5', name: 'Aditya Kumar', role: 'employee', team: 'team-2', department: 'Design',
      email: 'aditya@aura.co', avatar: { initials: 'AK', color: '#0ea5e9' },
      joinDate: '2022-07-05', status: 'active',
      performance: { score: 91, tasksCompleted: 28, tasksTotal: 30, attendance: 96, punctuality: 93, monthlyScores: [83, 86, 88, 90, 91, 91] },
      gamification: { points: 1680, badges: ['🎯', '⚡', '🔥', '📈'], streak: 15, rank: 7 },
      recentActivity: [
        { id: 'a13', date: '2026-05-24', action: 'Completed task: Design System V2', points: 50 },
      ],
      salary: 88000, skills: ['Figma', 'Adobe XD', 'Prototyping', 'CSS'],
    },
    {
      id: 'emp-6', name: 'Divya Sharma', role: 'employee', team: 'team-2', department: 'Design',
      email: 'divya@aura.co', avatar: { initials: 'DS', color: '#a855f7' },
      joinDate: '2023-05-10', status: 'active',
      performance: { score: 78, tasksCompleted: 18, tasksTotal: 24, attendance: 90, punctuality: 87, monthlyScores: [70, 73, 75, 77, 78, 78] },
      gamification: { points: 890, badges: ['🎯', '⚡'], streak: 7, rank: 10 },
      recentActivity: [
        { id: 'a15', date: '2026-05-23', action: 'Completed task: Icon Library', points: 25 },
      ],
      salary: 75000, skills: ['Illustrator', 'Figma', 'Motion Design'],
    },
    {
      id: 'emp-7', name: 'Rahul Verma', role: 'employee', team: 'team-2', department: 'Design',
      email: 'rahul@aura.co', avatar: { initials: 'RV', color: '#84cc16' },
      joinDate: '2024-03-01', status: 'active',
      performance: { score: 65, tasksCompleted: 10, tasksTotal: 16, attendance: 85, punctuality: 82, monthlyScores: [58, 60, 62, 64, 65, 65] },
      gamification: { points: 380, badges: ['🎯'], streak: 2, rank: 15 },
      recentActivity: [
        { id: 'a16', date: '2026-05-20', action: 'Completed task: Landing Page Wireframe', points: 10 },
      ],
      salary: 62000, skills: ['Sketch', 'InVision', 'Photoshop'],
    },
    {
      id: 'emp-8', name: 'Nisha Gupta', role: 'employee', team: 'team-2', department: 'Design',
      email: 'nisha@aura.co', avatar: { initials: 'NG', color: '#f59e0b' },
      joinDate: '2022-12-15', status: 'active',
      performance: { score: 82, tasksCompleted: 22, tasksTotal: 26, attendance: 92, punctuality: 89, monthlyScores: [75, 77, 79, 81, 82, 82] },
      gamification: { points: 1100, badges: ['🎯', '🌟'], streak: 9, rank: 9 },
      recentActivity: [
        { id: 'a17', date: '2026-05-24', action: 'Completed task: Brand Guidelines Update', points: 25 },
      ],
      salary: 80000, skills: ['Figma', 'Design Systems', 'User Research'],
    },
    // Team 3 - Marketing
    {
      id: 'emp-9', name: 'Vivek Reddy', role: 'employee', team: 'team-3', department: 'Marketing',
      email: 'vivek@aura.co', avatar: { initials: 'VR', color: '#ef4444' },
      joinDate: '2021-11-20', status: 'active',
      performance: { score: 95, tasksCompleted: 35, tasksTotal: 36, attendance: 98, punctuality: 97, monthlyScores: [88, 90, 92, 94, 95, 95] },
      gamification: { points: 2800, badges: ['🎯', '⚡', '🔥', '🏆', '📈'], streak: 22, rank: 2 },
      recentActivity: [
        { id: 'a19', date: '2026-05-24', action: 'Completed task: Q2 SEO Strategy', points: 50 },
      ],
      salary: 95000, skills: ['SEO', 'SEM', 'Content Marketing', 'Analytics', 'Social Media'],
    },
    {
      id: 'emp-10', name: 'Anita Bose', role: 'employee', team: 'team-3', department: 'Marketing',
      email: 'anita@aura.co', avatar: { initials: 'AB', color: '#06b6d4' },
      joinDate: '2022-04-08', status: 'active',
      performance: { score: 88, tasksCompleted: 26, tasksTotal: 30, attendance: 95, punctuality: 93, monthlyScores: [80, 83, 85, 87, 88, 88] },
      gamification: { points: 1450, badges: ['🎯', '🌟', '🔥'], streak: 14, rank: 7 },
      recentActivity: [
        { id: 'a22', date: '2026-05-24', action: 'Completed task: Social Media Calendar', points: 25 },
      ],
      salary: 82000, skills: ['Content Writing', 'Social Media', 'Email Marketing'],
    },
    {
      id: 'emp-11', name: 'Sanjay Malik', role: 'employee', team: 'team-3', department: 'Marketing',
      email: 'sanjay@aura.co', avatar: { initials: 'SM', color: '#64748b' },
      joinDate: '2023-02-14', status: 'inactive',
      performance: { score: 71, tasksCompleted: 15, tasksTotal: 22, attendance: 78, punctuality: 75, monthlyScores: [68, 69, 70, 71, 72, 71] },
      gamification: { points: 590, badges: ['🎯'], streak: 4, rank: 13 },
      recentActivity: [
        { id: 'a23', date: '2026-05-10', action: 'Completed task: Blog Post Draft', points: 10 },
      ],
      salary: 68000, skills: ['PPC', 'Google Ads', 'Analytics'],
    },
    {
      id: 'emp-12', name: 'Kavita Roy', role: 'employee', team: 'team-3', department: 'Marketing',
      email: 'kavita@aura.co', avatar: { initials: 'KR', color: '#10b981' },
      joinDate: '2022-09-30', status: 'active',
      performance: { score: 84, tasksCompleted: 23, tasksTotal: 27, attendance: 93, punctuality: 91, monthlyScores: [77, 79, 81, 83, 84, 84] },
      gamification: { points: 1020, badges: ['🎯', '🌟'], streak: 8, rank: 11 },
      recentActivity: [
        { id: 'a24', date: '2026-05-23', action: 'Completed task: Influencer Outreach', points: 25 },
      ],
      salary: 78000, skills: ['Influencer Marketing', 'Brand Partnerships', 'PR'],
    },
  ];

  const teams = [
    { id: 'team-1', name: 'Engineering', department: 'Engineering', leadId: 'tl-1', memberIds: ['emp-1', 'emp-2', 'emp-3', 'emp-4'] },
    { id: 'team-2', name: 'Design', department: 'Design', leadId: 'tl-2', memberIds: ['emp-5', 'emp-6', 'emp-7', 'emp-8'] },
    { id: 'team-3', name: 'Marketing', department: 'Marketing', leadId: 'tl-3', memberIds: ['emp-9', 'emp-10', 'emp-11', 'emp-12'] },
  ];

  const tasks = [
    // Team 1 tasks
    { id: 'task-1', title: 'Build Dashboard API', description: 'Create REST endpoints for analytics dashboard', assignedTo: 'emp-1', team: 'team-1', priority: 'high', status: 'completed', dueDate: '2026-05-20', pointsReward: 50, createdAt: '2026-05-10' },
    { id: 'task-2', title: 'Database Schema Design', description: 'Design normalized schema for user management', assignedTo: 'emp-2', team: 'team-1', priority: 'high', status: 'completed', dueDate: '2026-05-22', pointsReward: 50, createdAt: '2026-05-12' },
    { id: 'task-3', title: 'API Integration Tests', description: 'Write unit and integration tests for all API endpoints', assignedTo: 'emp-1', team: 'team-1', priority: 'medium', status: 'in-progress', dueDate: '2026-05-30', pointsReward: 25, createdAt: '2026-05-18' },
    { id: 'task-4', title: 'Frontend Performance Optimization', description: 'Reduce bundle size and improve load time', assignedTo: 'emp-3', team: 'team-1', priority: 'medium', status: 'pending', dueDate: '2026-06-05', pointsReward: 25, createdAt: '2026-05-20' },
    { id: 'task-5', title: 'Authentication Module', description: 'Implement JWT-based authentication', assignedTo: 'emp-4', team: 'team-1', priority: 'high', status: 'overdue', dueDate: '2026-05-18', pointsReward: 50, createdAt: '2026-05-05' },
    { id: 'task-6', title: 'CI/CD Pipeline Setup', description: 'Configure GitHub Actions for automated deployment', assignedTo: 'emp-2', team: 'team-1', priority: 'medium', status: 'in-progress', dueDate: '2026-05-28', pointsReward: 25, createdAt: '2026-05-15' },
    { id: 'task-7', title: 'Code Review Process', description: 'Establish code review guidelines and checklist', assignedTo: 'emp-3', team: 'team-1', priority: 'low', status: 'completed', dueDate: '2026-05-25', pointsReward: 10, createdAt: '2026-05-14' },
    // Team 2 tasks
    { id: 'task-8', title: 'Design System V2', description: 'Redesign component library with new brand identity', assignedTo: 'emp-5', team: 'team-2', priority: 'high', status: 'completed', dueDate: '2026-05-24', pointsReward: 50, createdAt: '2026-05-08' },
    { id: 'task-9', title: 'Mobile App Wireframes', description: 'Create wireframes for all 12 screens', assignedTo: 'emp-6', team: 'team-2', priority: 'high', status: 'in-progress', dueDate: '2026-05-29', pointsReward: 50, createdAt: '2026-05-16' },
    { id: 'task-10', title: 'Landing Page Redesign', description: 'Full visual revamp of the main landing page', assignedTo: 'emp-7', team: 'team-2', priority: 'medium', status: 'overdue', dueDate: '2026-05-19', pointsReward: 25, createdAt: '2026-05-10' },
    { id: 'task-11', title: 'Brand Guidelines Document', description: 'Update typography and color specifications', assignedTo: 'emp-8', team: 'team-2', priority: 'medium', status: 'completed', dueDate: '2026-05-23', pointsReward: 25, createdAt: '2026-05-13' },
    { id: 'task-12', title: 'Icon Library Expansion', description: 'Create 50 new icons following the grid system', assignedTo: 'emp-6', team: 'team-2', priority: 'low', status: 'completed', dueDate: '2026-05-22', pointsReward: 10, createdAt: '2026-05-15' },
    // Team 3 tasks
    { id: 'task-14', title: 'Q2 SEO Strategy', description: 'Keyword research and on-page optimization plan', assignedTo: 'emp-9', team: 'team-3', priority: 'high', status: 'completed', dueDate: '2026-05-24', pointsReward: 50, createdAt: '2026-05-12' },
    { id: 'task-15', title: 'Social Media Calendar', description: 'Plan 30-day content calendar for all platforms', assignedTo: 'emp-10', team: 'team-3', priority: 'medium', status: 'completed', dueDate: '2026-05-23', pointsReward: 25, createdAt: '2026-05-14' },
    { id: 'task-16', title: 'Influencer Partnership Outreach', description: 'Contact 20 micro-influencers in our niche', assignedTo: 'emp-12', team: 'team-3', priority: 'medium', status: 'in-progress', dueDate: '2026-05-31', pointsReward: 25, createdAt: '2026-05-18' },
  ];

  const announcements = [
    { id: 'ann-1', title: 'Q2 Performance Reviews This Week', message: 'All team leaders must submit Q2 performance reviews by Friday. Kindly ensure all metrics are updated in the system before submission.', category: 'HR', date: '2026-05-24', author: 'Priya Sharma', authorId: 'admin-1' },
    { id: 'ann-2', title: 'New Leave Policy Effective June 1', message: 'The updated leave policy will take effect from June 1, 2026. Key changes include 2 extra casual leaves and a new Work From Home policy. Full details in the HR portal.', category: 'General', date: '2026-05-22', author: 'Priya Sharma', authorId: 'admin-1' },
    { id: 'ann-3', title: '🎉 Vivek Reddy — Champion of the Month!', message: 'Congratulations to Vivek Reddy (Marketing) for achieving Champion status with 2800+ gamification points! Your dedication and consistency are an inspiration to the entire team.', category: 'General', date: '2026-05-20', author: 'Priya Sharma', authorId: 'admin-1' },
  ];

  const kudos = [
    { id: 'k-1', fromId: 'tl-1', fromName: 'Rohan Kapoor', toId: 'emp-1', toName: 'Arjun Mehta', message: 'Exceptional work on the API integration! Delivered 2 days early with zero bugs. 🚀', emoji: '🚀', date: '2026-05-22' },
    { id: 'k-2', fromId: 'tl-2', fromName: 'Sneha Patel', toId: 'emp-5', toName: 'Aditya Kumar', message: 'The new design system is absolutely stunning. You\'ve set a new bar for us!', emoji: '🎨', date: '2026-05-23' },
    { id: 'k-3', fromId: 'tl-3', fromName: 'Dev Nair', toId: 'emp-9', toName: 'Vivek Reddy', message: 'Q2 SEO strategy is brilliant. Organic traffic up 40% this month thanks to you!', emoji: '📈', date: '2026-05-24' },
  ];

  const pointsLog = [
    { id: 'pl-1', userId: 'emp-1', action: 'Task Completed: Build Dashboard API', points: 50, date: '2026-05-20' },
    { id: 'pl-2', userId: 'emp-1', action: 'Kudos Received', points: 15, date: '2026-05-22' },
  ];

  // Upgraded new sub-stores
  const vocabulary = {
    salary: 'Salary',
    appraisal: 'Appraisal',
    performanceScore: 'Performance Score',
    points: 'Points',
  };

  const appraisalRequests = [
    {
      id: 'req-1',
      tlId: 'tl-1',
      tlName: 'Rohan Kapoor',
      employeeId: 'emp-1',
      employeeName: 'Arjun Mehta',
      type: 'Salary Hike',
      currentSalary: 85000,
      proposedSalary: 95000,
      reason: 'Arjun has successfully restructured the entire DB core endpoints and finished three consecutive tasks early.',
      proposedVocabKey: 'salary',
      proposedVocabVal: 'Base Reward',
      status: 'pending',
      date: '2026-05-24'
    }
  ];

  const eotmId = 'emp-9'; // Vivek Reddy
  const eotyId = 'emp-2'; // Priti Joshi

  const chatMessages = [
    { id: 'msg-1', senderId: 'tl-1', senderName: 'Rohan Kapoor', senderRole: 'teamlead', text: 'Hey team, let\'s make sure we wrap up all Q2 tasks by Friday! 🚀', date: '2026-05-25 10:00' },
    { id: 'msg-2', senderId: 'emp-1', senderName: 'Arjun Mehta', senderRole: 'employee', text: 'On it, Rohan! DB API integration is complete, working on testing now.', date: '2026-05-25 10:05' },
    { id: 'msg-3', senderId: 'admin-1', senderName: 'Priya Sharma', senderRole: 'admin', text: 'Excellent progress, team! Let\'s keep up the great momentum.', date: '2026-05-25 10:15' },
  ];

  const monthEndReports = [
    {
      id: 'rep-1',
      submittedBy: 'tl-1',
      teamId: 'team-1',
      month: 'May 2026',
      summary: 'Overall the engineering team had a fantastic month. Arjun completed his sprint goals ahead of time. Priti refactored the database beautifully. Karan is catching up and Meera is on leave but was helpful before leaving.',
      date: '2026-05-24',
      status: 'submitted'
    }
  ];

  const aiEvaluations = [
    {
      id: 'ai-1',
      employeeId: 'emp-1',
      month: 'May 2026',
      summary: 'Arjun has demonstrated outstanding technical proficiency in backend API integration. His 87% performance index and high completion rate place him in the upper quartile of the engineering team.',
      strengths: 'API Development, Task Punctuality, Core Backend Logic',
      improvements: 'AWS Infrastructure mastery, Code documentation depth',
      recommendations: 'Promote to Senior Engineer / Tech Lead track in the next review cycle. Provide leadership training.',
      shared: true,
      date: '2026-05-24'
    }
  ];

  const vouchersRedeemed = [
    { id: 'vr-1', userId: 'emp-1', voucherId: 'v-travel-1', title: 'Wanderlust Weekend Staycation', pointsPaid: 600, code: 'AURA-WANDER-7729', status: 'fulfilled', date: '2026-05-22' }
  ];

  const chatUnread = false;

  const moodLogs = [
    { id: 'mood-1', userId: 'emp-1', mood: '😄 Great', notes: 'Completed the core DB schema early!', date: new Date().toISOString().split('T')[0] },
    { id: 'mood-2', userId: 'emp-2', mood: '🙂 Good', notes: 'Sprint setup complete, testing is solid.', date: new Date().toISOString().split('T')[0] },
    { id: 'mood-3', userId: 'emp-5', mood: '😐 Okay', notes: 'Getting feedback on Figma design proposals.', date: new Date().toISOString().split('T')[0] }
  ];

  const attendanceChecks = [
    { id: 'att-1', userId: 'emp-1', time: '09:05 AM', mode: 'Remote', date: new Date().toISOString().split('T')[0] },
    { id: 'att-2', userId: 'emp-2', time: '08:58 AM', mode: 'On-Site', date: new Date().toISOString().split('T')[0] },
    { id: 'att-5', userId: 'emp-5', time: '09:15 AM', mode: 'Hybrid', date: new Date().toISOString().split('T')[0] }
  ];

  return {
    employees, teams, tasks, announcements, kudos, pointsLog,
    vocabulary, appraisalRequests, eotmId, eotyId, chatMessages,
    monthEndReports, aiEvaluations, vouchersRedeemed, chatUnread,
    moodLogs, attendanceChecks
  };
}

// ═══════════════════════════════════════════════════════════
// REDUCER
// ═══════════════════════════════════════════════════════════
function hrReducer(state, action) {
  switch (action.type) {
    case 'CH_CHEAT_ELIGIBILITY': {
      return {
        ...state,
        employees: state.employees.map(e =>
          e.id === action.payload.employeeId
            ? {
                ...e,
                gamification: {
                  ...e.gamification,
                  points: 3500,
                  streak: 90
                }
              }
            : e
        )
      };
    }
    case 'ADD_EMPLOYEE': {
      const newEmp = {
        ...action.payload,
        id: `emp-${Date.now()}`,
        avatar: {
          initials: action.payload.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
          color: ['#6366f1', '#8b5cf6', '#ec4899', '#0ea5e9', '#10b981', '#f97316', '#ef4444', '#14b8a6'][Math.floor(Math.random() * 8)],
        },
        performance: { score: 0, tasksCompleted: 0, tasksTotal: 0, attendance: 100, punctuality: 100, monthlyScores: [0, 0, 0, 0, 0, 0] },
        gamification: { points: 0, badges: [], streak: 0, rank: 99 },
        recentActivity: [{ id: Date.now(), date: new Date().toISOString().split('T')[0], action: 'Joined Aura', points: 0 }],
        salary: Number(action.payload.salary) || 50000,
        skills: action.payload.skills ? action.payload.skills.split(',').map(s => s.trim()) : [],
      };
      return { ...state, employees: [...state.employees, newEmp] };
    }
    case 'EDIT_EMPLOYEE': {
      return {
        ...state,
        employees: state.employees.map(e => e.id === action.payload.id ? { ...e, ...action.payload } : e),
      };
    }
    case 'DELETE_EMPLOYEE': {
      return { ...state, employees: state.employees.filter(e => e.id !== action.payload.id) };
    }
    case 'TOGGLE_STATUS': {
      return {
        ...state,
        employees: state.employees.map(e =>
          e.id === action.payload.id
            ? { ...e, status: e.status === 'active' ? 'inactive' : 'active' }
            : e
        ),
      };
    }
    case 'ADD_TASK': {
      const task = { ...action.payload, id: `task-${Date.now()}`, createdAt: new Date().toISOString().split('T')[0] };
      return { ...state, tasks: [...state.tasks, task] };
    }
    case 'UPDATE_TASK_STATUS': {
      const { taskId, status, awardPoints } = action.payload;
      let newEmployees = state.employees;
      let newTasks = state.tasks.map(t => t.id === taskId ? { ...t, status } : t);
      const task = state.tasks.find(t => t.id === taskId);
      if (awardPoints && task && status === 'completed') {
        newEmployees = state.employees.map(e => {
          if (e.id === task.assignedTo) {
            const newPoints = e.gamification.points + task.pointsReward;
            const newCompleted = e.performance.tasksCompleted + 1;
            const newScore = clamp(Math.round((newCompleted / Math.max(e.performance.tasksTotal, newCompleted)) * 100), 0, 100);
            const newBadges = [...e.gamification.badges];
            if (!newBadges.includes('🎯') && newCompleted >= 1) newBadges.push('🎯');
            const newActivity = [
              { id: Date.now(), date: new Date().toISOString().split('T')[0], action: `Completed task: ${task.title}`, points: task.pointsReward },
              ...e.recentActivity,
            ];
            return {
              ...e,
              gamification: { ...e.gamification, points: newPoints, badges: newBadges },
              performance: { ...e.performance, tasksCompleted: newCompleted, score: newScore },
              recentActivity: newActivity,
            };
          }
          return e;
        });
      }
      return { ...state, tasks: newTasks, employees: newEmployees };
    }
    case 'SEND_KUDOS': {
      const { fromId, fromName, toId, toName, message, emoji } = action.payload;
      const newKudo = { id: `k-${Date.now()}`, fromId, fromName, toId, toName, message, emoji, date: new Date().toISOString().split('T')[0] };
      const newEmployees = state.employees.map(e => {
        if (e.id === toId) {
          const newPoints = e.gamification.points + 15;
          const newBadges = [...e.gamification.badges];
          const newActivity = [
            { id: Date.now(), date: new Date().toISOString().split('T')[0], action: `Received Kudos from ${fromName}`, points: 15 },
            ...e.recentActivity,
          ];
          return { ...e, gamification: { ...e.gamification, points: newPoints, badges: newBadges }, recentActivity: newActivity };
        }
        return e;
      });
      return { ...state, kudos: [newKudo, ...state.kudos], employees: newEmployees };
    }
    case 'ADD_ANNOUNCEMENT': {
      const ann = { ...action.payload, id: `ann-${Date.now()}`, date: new Date().toISOString().split('T')[0] };
      return { ...state, announcements: [ann, ...state.announcements] };
    }
    case 'DELETE_ANNOUNCEMENT': {
      return { ...state, announcements: state.announcements.filter(a => a.id !== action.payload.id) };
    }
    case 'PROMOTE_TO_LEAD': {
      return {
        ...state,
        employees: state.employees.map(e => e.id === action.payload.id ? { ...e, role: 'teamlead' } : e),
      };
    }
    
    // NEW ACTION HANDLERS
    case 'UPDATE_EOTM_EOTY': {
      return {
        ...state,
        eotmId: action.payload.eotmId || state.eotmId,
        eotyId: action.payload.eotyId || state.eotyId
      };
    }
    case 'SUBMIT_APPRAISAL_REQUEST': {
      const newReq = {
        ...action.payload,
        id: `req-${Date.now()}`,
        status: 'pending',
        date: new Date().toISOString().split('T')[0]
      };
      return { ...state, appraisalRequests: [...state.appraisalRequests, newReq] };
    }
    case 'PROCESS_APPRAISAL_REQUEST': {
      const { id, status, updatedVocabKey, updatedVocabVal } = action.payload;
      const req = state.appraisalRequests.find(r => r.id === id);
      if (!req) return state;

      let newEmployees = state.employees;
      let newVocab = { ...state.vocabulary };

      if (status === 'approved') {
        // 1. Update salary/details
        newEmployees = state.employees.map(emp => {
          if (emp.id === req.employeeId) {
            return {
              ...emp,
              salary: Number(req.proposedSalary) || emp.salary,
              recentActivity: [
                { id: Date.now(), date: new Date().toISOString().split('T')[0], action: `Salary appraised successfully to ₹${req.proposedSalary.toLocaleString()}`, points: 0 },
                ...emp.recentActivity
              ]
            };
          }
          return emp;
        });

        // 2. If suggested dynamic vocab exists, apply it
        if (updatedVocabKey && updatedVocabVal) {
          newVocab[updatedVocabKey] = updatedVocabVal;
        }
      }

      const updatedRequests = state.appraisalRequests.map(r => r.id === id ? { ...r, status } : r);
      return { ...state, appraisalRequests: updatedRequests, employees: newEmployees, vocabulary: newVocab };
    }
    case 'UPDATE_VOCABULARY': {
      return {
        ...state,
        vocabulary: { ...state.vocabulary, ...action.payload }
      };
    }
    case 'SEND_CHAT_MESSAGE': {
      const newMsg = {
        id: `msg-${Date.now()}`,
        ...action.payload,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      return { ...state, chatMessages: [...state.chatMessages, newMsg], chatUnread: false };
    }
    case 'RECEIVE_CHAT_MESSAGE': {
      const newMsg = {
        id: `msg-${Date.now()}`,
        ...action.payload,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      return { ...state, chatMessages: [...state.chatMessages, newMsg], chatUnread: true };
    }
    case 'CLEAR_CHAT_UNREAD': {
      return { ...state, chatUnread: false };
    }
    case 'SUBMIT_MONTH_REPORT': {
      const newRep = {
        ...action.payload,
        id: `rep-${Date.now()}`,
        date: new Date().toISOString().split('T')[0]
      };
      return { ...state, monthEndReports: [...state.monthEndReports, newRep] };
    }
    case 'SHARE_AI_EVALUATION': {
      const newEval = {
        ...action.payload,
        id: `ai-${Date.now()}`,
        shared: true,
        date: new Date().toISOString().split('T')[0]
      };
      // remove old evaluations of this month for this employee to keep simple
      const filtered = state.aiEvaluations.filter(e => !(e.employeeId === action.payload.employeeId && e.month === action.payload.month));
      return { ...state, aiEvaluations: [...filtered, newEval] };
    }
    case 'REDEEM_VOUCHER': {
      const { userId, voucherId, cost, title } = action.payload;
      const voucherCode = `${title.split(' ').map(w => w[0]).join('').toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const redemption = {
        id: `vr-${Date.now()}`,
        userId,
        voucherId,
        title,
        pointsPaid: cost,
        code: voucherCode,
        status: 'pending',
        date: new Date().toISOString().split('T')[0]
      };
      const newEmployees = state.employees.map(e => {
        if (e.id === userId) {
          const newPoints = e.gamification.points - cost;
          const newActivity = [
            { id: Date.now(), date: new Date().toISOString().split('T')[0], action: `Redeemed Voucher: ${title} (${voucherCode})`, points: -cost },
            ...e.recentActivity,
          ];
          return {
            ...e,
            gamification: { ...e.gamification, points: newPoints },
            recentActivity: newActivity
          };
        }
        return e;
      });
      return { ...state, employees: newEmployees, vouchersRedeemed: [...state.vouchersRedeemed, redemption] };
    }
    case 'FULFILL_VOUCHER': {
      const { redemptionId } = action.payload;
      return {
        ...state,
        vouchersRedeemed: state.vouchersRedeemed.map(vr => 
          vr.id === redemptionId ? { ...vr, status: 'fulfilled' } : vr
        )
      };
    }
    case 'CHECK_IN_MOOD': {
      const { userId, mood, notes } = action.payload;
      const newMoodLog = {
        id: `mood-${Date.now()}`,
        userId,
        mood,
        notes,
        date: new Date().toISOString().split('T')[0]
      };
      const newEmployees = state.employees.map(e => {
        if (e.id === userId) {
          const newPoints = e.gamification.points + 5;
          const newActivity = [
            { id: Date.now(), date: new Date().toISOString().split('T')[0], action: `Daily Mood Checked: ${mood}`, points: 5 },
            ...e.recentActivity,
          ];
          return {
            ...e,
            gamification: { ...e.gamification, points: newPoints },
            recentActivity: newActivity
          };
        }
        return e;
      });
      return {
        ...state,
        employees: newEmployees,
        moodLogs: [...(state.moodLogs || []), newMoodLog]
      };
    }
    case 'CLOCK_IN': {
      const { userId, mode } = action.payload;
      const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const dateStr = new Date().toISOString().split('T')[0];
      const newCheck = {
        id: `att-${Date.now()}`,
        userId,
        time: timeStr,
        mode,
        date: dateStr
      };
      const newEmployees = state.employees.map(e => {
        if (e.id === userId) {
          const newAttendance = Math.min(100, Math.round(e.performance.attendance * 0.9 + 10));
          return {
            ...e,
            status: 'active',
            performance: { ...e.performance, attendance: newAttendance }
          };
        }
        return e;
      });
      return {
        ...state,
        employees: newEmployees,
        attendanceChecks: [...(state.attendanceChecks || []), newCheck]
      };
    }
    case 'ADD_MICRO_POINTS': {
      const { userId, points, reason } = action.payload;
      const newEmployees = state.employees.map(e => {
        if (e.id === userId) {
          const newPoints = e.gamification.points + points;
          const newActivity = [
            { id: Date.now(), date: new Date().toISOString().split('T')[0], action: reason, points },
            ...e.recentActivity,
          ];
          return {
            ...e,
            gamification: { ...e.gamification, points: newPoints },
            recentActivity: newActivity
          };
        }
        return e;
      });
      return { ...state, employees: newEmployees };
    }
    case 'ENDORSE_SKILL': {
      const { employeeId, skillName } = action.payload;
      const newEmployees = state.employees.map(e => {
        if (e.id === employeeId) {
          const newPoints = e.gamification.points + 10;
          const newActivity = [
            { id: Date.now(), date: new Date().toISOString().split('T')[0], action: `Skill Endorsed: ${skillName}`, points: 10 },
            ...e.recentActivity,
          ];
          return {
            ...e,
            gamification: { ...e.gamification, points: newPoints },
            recentActivity: newActivity
          };
        }
        return e;
      });
      return { ...state, employees: newEmployees };
    }
    default:
      return state;
  }
}

// ═══════════════════════════════════════════════════════════
// TOAST CONTEXT
// ═══════════════════════════════════════════════════════════
const ToastContext = createContext(null);
const useToast = () => useContext(ToastContext);

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);
  const removeToast = useCallback((id) => setToasts(prev => prev.filter(t => t.id !== id)), []);

  const TOAST_STYLES = {
    success: 'bg-emerald-600',
    error: 'bg-red-600',
    warning: 'bg-amber-500',
    info: 'bg-indigo-600',
  };

  const toastEl = (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className={`${TOAST_STYLES[t.type]} text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 min-w-[280px] max-w-[380px] animate-slide-up pointer-events-auto`}>
          <span className="flex-1 text-sm font-medium">{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="p-0.5 hover:bg-white/20 rounded"><X size={14} /></button>
        </div>
      ))}
    </div>
  );

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      {ReactDOM.createPortal(toastEl, document.body)}
    </ToastContext.Provider>
  );
}

// ═══════════════════════════════════════════════════════════
// MODAL COMPONENT
// ═══════════════════════════════════════════════════════════
function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const overlayRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const sizeClass = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl', '2xl': 'max-w-4xl' }[size] || 'max-w-md';

  return ReactDOM.createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className={`relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full ${sizeClass} max-h-[90vh] flex flex-col overflow-hidden`}>
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
            <X size={18} className="text-slate-500" />
          </button>
        </div>
        <div className="overflow-y-auto p-5 flex-1">{children}</div>
      </div>
    </div>,
    document.body
  );
}

// ═══════════════════════════════════════════════════════════
// COMMON UI COMPONENTS
// ═══════════════════════════════════════════════════════════
function Avatar({ initials, color, size = 'md' }) {
  const sizeClasses = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-14 h-14 text-xl', xl: 'w-20 h-20 text-3xl' };
  return (
    <div className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0`} style={{ backgroundColor: color }}>
      {initials}
    </div>
  );
}

function StatusBadge({ status }) {
  const cfg = {
    active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
    'on-leave': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
    inactive: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  };
  const labels = { active: 'Active', 'on-leave': 'On Leave', inactive: 'Inactive' };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cfg[status] || cfg.inactive}`}>{labels[status] || status}</span>;
}

function LevelBadge({ points }) {
  const lvl = getLevel(points);
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${lvl.bg}`}>{lvl.name}</span>;
}

function ProgressBar({ value, max = 100, color = 'indigo', height = 'h-2' }) {
  const pct = clamp((value / max) * 100, 0, 100);
  const colors = {
    indigo: 'bg-indigo-500', green: 'bg-emerald-500', blue: 'bg-blue-500',
    purple: 'bg-purple-500', amber: 'bg-amber-500', red: 'bg-red-500',
  };
  return (
    <div className={`w-full ${height} bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden`}>
      <div className={`${height} ${colors[color] || colors.indigo} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function StatCard({ label, value, sub, icon: Icon, color = 'indigo', trend }) {
  const colors = {
    indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400',
    green: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
    amber: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
    red: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400',
  };
  return (
    <div className="card p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
      {Icon && <div className={`p-3 rounded-xl ${colors[color]}`}><Icon size={22} /></div>}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        {sub && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sub}</p>}
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs mt-1 font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
            {Math.abs(trend)}% vs last month
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon = Target, title = 'No data found', message = 'Nothing to display here yet.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
        <Icon size={28} className="text-slate-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">{message}</p>
    </div>
  );
}

function ChartContainer({ children, title, height = 300 }) {
  return (
    <div className="card p-5">
      {title && <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

function PerformanceRing({ score, size = 120 }) {
  const clamped = clamp(score);
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const color = clamped >= 80 ? '#10b981' : clamped >= 60 ? '#6366f1' : '#ef4444';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={8} />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={8}
          strokeLinecap="round" strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900 dark:text-white">{clamped}%</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">Score</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// EMPLOYEE OF THE YEAR & MONTH PODIUM
// ═══════════════════════════════════════════════════════════
function RecognitionsPodium({ state }) {
  const { eotmId, eotyId, employees } = state;
  const eotm = employees.find(e => e.id === eotmId);
  const eoty = employees.find(e => e.id === eotyId);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      {/* EOTM Card */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-200 dark:border-amber-900 bg-gradient-to-br from-amber-500/10 to-amber-600/5 dark:from-amber-950/20 dark:to-slate-800 p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all group duration-300">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-6 -mt-6 group-hover:scale-125 transition-transform duration-500" />
        <div className="w-14 h-14 rounded-2xl bg-amber-500/20 dark:bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <Trophy size={28} className="animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-700 dark:text-amber-400">Employee of the Month</span>
          {eotm ? (
            <div className="mt-2 flex items-center gap-3">
              <Avatar initials={eotm.avatar.initials} color={eotm.avatar.color} size="sm" />
              <div className="min-w-0">
                <p className="font-bold text-slate-900 dark:text-white truncate text-base">{eotm.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{eotm.department} Team</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 mt-2">Not selected yet</p>
          )}
        </div>
        <div className="text-3xl select-none opacity-80 group-hover:scale-110 transition-transform duration-300">🏆</div>
      </div>

      {/* EOTY Card */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-200 dark:border-indigo-950 bg-gradient-to-br from-indigo-500/10 to-purple-600/5 dark:from-indigo-950/20 dark:to-slate-800 p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition-all group duration-300">
        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl -mr-6 -mt-6 group-hover:scale-125 transition-transform duration-500" />
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
          <Award size={28} className="animate-bounce-slow" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-700 dark:text-indigo-400">Employee of the Year</span>
          {eoty ? (
            <div className="mt-2 flex items-center gap-3">
              <Avatar initials={eoty.avatar.initials} color={eoty.avatar.color} size="sm" />
              <div className="min-w-0">
                <p className="font-bold text-slate-900 dark:text-white truncate text-base">{eoty.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{eoty.department} Team</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 mt-2">Not selected yet</p>
          )}
        </div>
        <div className="text-3xl select-none opacity-80 group-hover:scale-110 transition-transform duration-300">⭐</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SHARED LEADERBOARD & COMPARISONS
// ═══════════════════════════════════════════════════════════
function Leaderboard({ employees, title = 'Leaderboard', currentUserId, vocab }) {
  const sorted = useMemo(() =>
    [...employees]
      .filter(e => e.role !== 'admin')
      .sort((a, b) => b.gamification.points - a.gamification.points)
      .map((e, i) => ({ ...e, computedRank: i + 1 })),
    [employees]
  );

  const medals = ['🥇', '🥈', '🥉'];
  const medalBg = [
    'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700/50',
    'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600',
    'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-700/50',
  ];

  if (sorted.length === 0) return <EmptyState title="No rankings yet" message="Points will appear here as employees complete tasks." />;

  return (
    <div>
      {title && <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{title}</h3>}
      <div className="space-y-2">
        {sorted.map((emp, i) => {
          const isTop3 = i < 3;
          const isCurrentUser = emp.id === currentUserId;
          return (
            <div key={emp.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${isTop3 ? medalBg[i] : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'} ${isCurrentUser ? 'ring-2 ring-indigo-500' : ''}`}>
              <div className="w-8 text-center font-bold text-sm">
                {isTop3 ? <span className="text-xl">{medals[i]}</span> : <span className="text-slate-500">#{i + 1}</span>}
              </div>
              <Avatar initials={emp.avatar.initials} color={emp.avatar.color} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{emp.name} {isCurrentUser && <span className="text-xs text-indigo-500">(You)</span>}</p>
                  <LevelBadge points={emp.gamification.points} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{emp.department || emp.team}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{emp.gamification.points.toLocaleString()} {vocab.points || 'Points'}</p>
                <p className="text-xs text-slate-500 flex items-center justify-end gap-1">
                  <Flame size={11} className="text-orange-500" />{emp.gamification.streak}d
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function VSComparison({ employees, allowedIds, defaultAId, defaultBId, lockedAId, vocab }) {
  const allowed = useMemo(() => employees.filter(e => e.role !== 'admin' && (allowedIds ? allowedIds.includes(e.id) : true)), [employees, allowedIds]);
  const [empAId, setEmpAId] = useState(defaultAId || allowed[0]?.id || '');
  const [empBId, setEmpBId] = useState(defaultBId || allowed[1]?.id || '');

  const empA = employees.find(e => e.id === empAId);
  const empB = employees.find(e => e.id === empBId);

  const metrics = useMemo(() => {
    if (!empA || !empB) return [];
    return [
      { key: 'score', label: vocab.performanceScore || 'Performance Score', aVal: empA.performance.score, bVal: empB.performance.score, unit: '%' },
      { key: 'points', label: vocab.points || 'Total Points', aVal: empA.gamification.points, bVal: empB.gamification.points, unit: ' pts' },
      { key: 'attendance', label: 'Attendance', aVal: empA.performance.attendance, bVal: empB.performance.attendance, unit: '%' },
      { key: 'punctuality', label: 'Punctuality', aVal: empA.performance.punctuality, bVal: empB.performance.punctuality, unit: '%' },
      { key: 'completed', label: 'Tasks Completed', aVal: empA.performance.tasksCompleted, bVal: empB.performance.tasksCompleted, unit: '' },
    ];
  }, [empA, empB, vocab]);

  const radarData = useMemo(() => {
    if (!empA || !empB) return [];
    return [
      { metric: vocab.performanceScore || 'Perf Score', A: empA.performance.score, B: empB.performance.score },
      { metric: 'Attendance', A: empA.performance.attendance, B: empB.performance.attendance },
      { metric: 'Punctuality', A: empA.performance.punctuality, B: empB.performance.punctuality },
      { metric: 'Tasks Total', A: clamp((empA.performance.tasksCompleted / Math.max(1, empA.performance.tasksTotal)) * 100), B: clamp((empB.performance.tasksCompleted / Math.max(1, empB.performance.tasksTotal)) * 100) },
      { metric: 'Streak Score', A: clamp((empA.gamification.streak / 30) * 100), B: clamp((empB.gamification.streak / 30) * 100) },
    ];
  }, [empA, empB, vocab]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      <div className="card p-5 lg:col-span-2">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Metric Matchup</h3>
        <div className="flex gap-4 items-center mb-6">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Employee A</label>
            <select disabled={!!lockedAId} className="input-field" value={empAId} onChange={e => setEmpAId(e.target.value)}>
              {allowed.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <span className="font-extrabold text-slate-400 mt-5">VS</span>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Employee B</label>
            <select className="input-field" value={empBId} onChange={e => setEmpBId(e.target.value)}>
              {allowed.filter(e => e.id !== empAId).map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
        </div>

        {empA && empB ? (
          <div className="space-y-4">
            {metrics.map(m => {
              const total = m.aVal + m.bVal || 1;
              const aPct = (m.aVal / total) * 100;
              const bPct = (m.bVal / total) * 100;
              const aWin = m.aVal > m.bVal;
              const bWin = m.bVal > m.aVal;

              return (
                <div key={m.key} className="space-y-1">
                  <p className="text-xs font-semibold text-slate-500 text-center uppercase tracking-wider">{m.label}</p>
                  <div className="grid grid-cols-5 gap-3 items-center">
                    <div className="col-span-2 text-left">
                      <div className={`text-sm font-bold ${aWin ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {m.aVal.toLocaleString()}{m.unit}
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-1">
                        <div className={`h-1.5 rounded-full ${aWin ? 'bg-indigo-500' : 'bg-slate-400'}`} style={{ width: `${aPct}%` }} />
                      </div>
                    </div>
                    <div className="text-center text-xs font-bold text-slate-400">vs</div>
                    <div className="col-span-2 text-right">
                      <div className={`text-sm font-bold ${bWin ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {m.bVal.toLocaleString()}{m.unit}
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-1 flex justify-end">
                        <div className={`h-1.5 rounded-full ${bWin ? 'bg-emerald-500' : 'bg-slate-400'}`} style={{ width: `${bPct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState title="Select two employees" message="Choose Employee A and Employee B to see the comparison." />
        )}
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Radar Comparison</h3>
        {empA && empB ? (
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} outerRadius={70}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name={empA.name} dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
              <Radar name={empB.name} dataKey="B" stroke="#10b981" fill="#10b981" fillOpacity={0.25} strokeWidth={2} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip formatter={(val) => `${Math.round(val)}%`} />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState title="Select profiles" />
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SECURE LOGIN PORTAL
// ═══════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════
// SECURE LOGIN PORTAL
// ═══════════════════════════════════════════════════════════
function SecureLoginPortal({ state, onLogin }) {
  const [portalMode, setPortalMode] = useState(null); // null | 'employee' | 'hr'
  const [activeTab, setActiveTab] = useState('demo'); // 'demo' | 'credentials'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const demoAccounts = useMemo(() => {
    if (portalMode === 'employee') {
      return [
        { id: 'tl-1', role: 'teamlead', name: 'Rohan Kapoor', title: 'Engineering Lead', color: '#0ea5e9', initials: 'RK' },
        { id: 'emp-1', role: 'employee', name: 'Arjun Mehta', title: 'Software Engineer', color: '#10b981', initials: 'AM' }
      ];
    } else {
      return [
        { id: 'admin-1', role: 'admin', name: 'Priya Sharma', title: 'HR Director', color: '#6366f1', initials: 'PS' }
      ];
    }
  }, [portalMode]);

  const handleCredentialsSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    const matched = state.employees.find(emp => emp.email.toLowerCase() === email.toLowerCase());

    if (!matched) {
      setError('No employee account found with this email.');
      return;
    }

    if (password !== 'aura123') {
      setError('Incorrect password. (Hint: Use default password: aura123)');
      return;
    }

    // Role boundary validation
    if (portalMode === 'employee' && matched.role === 'admin') {
      setError('Access Denied. Priya Sharma is registered under Administrative credentials. Please use the HR Management Desk login.');
      return;
    }

    if (portalMode === 'hr' && matched.role !== 'admin') {
      setError(`Access Denied. ${matched.name} is registered under Employee credentials. Please use the Employee Workspace login.`);
      return;
    }

    onLogin(matched);
  };

  const handleDemoClick = (accountId) => {
    const matched = state.employees.find(emp => emp.id === accountId);
    if (matched) {
      onLogin(matched);
    }
  };

  if (!portalMode) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Ambient background decoration */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10 mb-8">
          <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 mb-4 hover:scale-105 transition-transform duration-300">
            <Sparkles size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight leading-none bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">AuraHR</h1>
          <p className="mt-2.5 text-sm text-slate-455 font-semibold tracking-wide">Enterprise Digital Workspace & People Operations</p>
        </div>

        <div className="sm:mx-auto sm:w-full sm:max-w-2xl relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Employee Portal Select */}
            <button
              onClick={() => { setPortalMode('employee'); setActiveTab('demo'); }}
              className="group relative flex flex-col items-center justify-between p-8 bg-slate-900/60 backdrop-blur-xl border border-slate-800 hover:border-purple-500/50 rounded-3xl text-center transition-all duration-300 hover:-translate-y-1 shadow-2xl"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-emerald-500/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <div className="w-16 h-16 bg-purple-950/50 border border-purple-800/40 rounded-2xl flex items-center justify-center mb-6 text-purple-400 group-hover:scale-110 transition-all duration-300 shadow-lg">
                <Users size={28} />
              </div>
              <h3 className="text-lg font-black text-white group-hover:text-purple-300 transition-colors">Employee Workspace</h3>
              <p className="text-xs text-slate-400 mt-2.5 leading-relaxed font-semibold">
                Clock in, complete tasks, exchange points for vouchers, track daily wellness, and manage your professional growth.
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs font-bold text-purple-400">
                <span>Enter Workspace</span>
                <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {/* HR Portal Select */}
            <button
              onClick={() => { setPortalMode('hr'); setActiveTab('demo'); }}
              className="group relative flex flex-col items-center justify-between p-8 bg-slate-900/60 backdrop-blur-xl border border-slate-800 hover:border-amber-500/50 rounded-3xl text-center transition-all duration-300 hover:-translate-y-1 shadow-2xl"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-indigo-500/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <div className="w-16 h-16 bg-amber-950/50 border border-amber-800/40 rounded-2xl flex items-center justify-center mb-6 text-amber-400 group-hover:scale-110 transition-all duration-300 shadow-lg">
                <Shield size={26} />
              </div>
              <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">HR Management Desk</h3>
              <p className="text-xs text-slate-400 mt-2.5 leading-relaxed font-semibold">
                Manage employee records, oversee wellness sentiment, evaluate AI appraisals, and fulfill rewards store redemptions.
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs font-bold text-amber-400">
                <span>Access Management</span>
                <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </div>
          
          <div className="mt-10 text-center">
            <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Secure TLS-encrypted Environment</span>
          </div>
        </div>
      </div>
    );
  }

  const isEmpMode = portalMode === 'employee';

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative Spheres depending on mode */}
      <div className={`absolute top-1/4 left-1/4 w-80 h-80 rounded-full blur-3xl transition-colors duration-500 ${isEmpMode ? 'bg-purple-500/10' : 'bg-amber-500/10'}`} />
      <div className={`absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl transition-colors duration-500 ${isEmpMode ? 'bg-emerald-500/5' : 'bg-indigo-500/10'}`} />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300 ${
          isEmpMode ? 'bg-gradient-to-tr from-purple-500 to-emerald-600 shadow-purple-500/20' : 'bg-gradient-to-tr from-amber-500 to-indigo-600 shadow-amber-500/20'
        }`}>
          {isEmpMode ? <Users size={24} className="text-white animate-pulse" /> : <Shield size={22} className="text-white animate-pulse" />}
        </div>
        <h2 className="mt-4 text-3xl font-black text-white tracking-tight">
          {isEmpMode ? 'Employee Workspace' : 'HR Management Desk'}
        </h2>
        <p className="mt-1.5 text-xs text-slate-400 font-semibold tracking-wide">
          AuraHR Access Hub • Secure Authentication Gate
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className={`bg-slate-900/85 backdrop-blur-2xl border rounded-3xl p-6 sm:p-8 shadow-2xl transition-all duration-300 ${
          isEmpMode ? 'border-purple-900/40 hover:border-purple-800/60' : 'border-amber-900/40 hover:border-amber-800/60'
        }`}>
          
          {/* Tab Selector */}
          <div className="flex gap-1 bg-slate-950 p-1.5 rounded-xl mb-6">
            <button
              onClick={() => { setActiveTab('demo'); setError(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'demo' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              🚀 Quick Demo Access
            </button>
            <button
              onClick={() => { setActiveTab('credentials'); setError(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'credentials' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              🔒 Corporate Credentials
            </button>
          </div>

          {error && (
            <div className="mb-4 bg-red-950/40 border border-red-800/50 text-red-400 px-3.5 py-2.5 rounded-xl text-xs flex items-start gap-2.5 font-medium leading-relaxed">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Demo Section */}
          {activeTab === 'demo' && (
            <div className="space-y-3">
              <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-2">Select a test profile to authenticate immediately:</p>
              {demoAccounts.map(account => (
                <button
                  key={account.id}
                  onClick={() => handleDemoClick(account.id)}
                  className="w-full flex items-center gap-4 p-3 bg-slate-950/60 hover:bg-slate-850 border border-slate-900 hover:border-slate-700 rounded-2xl text-left transition-all duration-300 group"
                >
                  <Avatar initials={account.initials} color={account.color} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors">{account.name}</p>
                    <p className="text-[10px] text-slate-500 font-bold capitalize mt-0.5">{account.title}</p>
                  </div>
                  <ChevronRight size={16} className="text-slate-700 group-hover:translate-x-1 group-hover:text-indigo-400 transition-all" />
                </button>
              ))}
            </div>
          )}

          {/* Credentials Section */}
          {activeTab === 'credentials' && (
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Corporate Email Address</label>
                <input
                  type="email"
                  className="input-field bg-slate-950 border-slate-850 focus:border-indigo-500 text-white placeholder-slate-700 text-sm font-semibold"
                  placeholder={isEmpMode ? "e.g. arjun@aura.co" : "e.g. priya@aura.co"}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Security Password</label>
                <input
                  type="password"
                  className="input-field bg-slate-950 border-slate-850 focus:border-indigo-500 text-white placeholder-slate-700 text-sm font-semibold"
                  placeholder="Password (Try: aura123)"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className={`w-full mt-3 text-white py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all duration-300 ${
                  isEmpMode ? 'bg-gradient-to-r from-purple-600 to-emerald-600 shadow-purple-600/20' : 'bg-gradient-to-r from-amber-600 to-indigo-600 shadow-amber-600/20'
                }`}
              >
                <Lock size={15} /> Authenticate Session
              </button>
            </form>
          )}

          {/* Back button */}
          <div className="mt-5 border-t border-slate-800/80 pt-4 text-center">
            <button
              onClick={() => { setPortalMode(null); setError(''); }}
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors font-bold flex items-center justify-center gap-1.5 mx-auto"
            >
              <ChevronLeft size={14} /> Back to Portal Selection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SIDEBAR & HEADER COMPONENTS
// ═══════════════════════════════════════════════════════════
function Sidebar({ navItems, activeSection, onNavigate, currentUser, accentColor = 'indigo', chatUnread, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const colors = {
    indigo: { active: 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20', brand: 'text-indigo-600 dark:text-indigo-400' },
    green: { active: 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20', brand: 'text-emerald-600 dark:text-emerald-400' },
    purple: { active: 'bg-purple-600 text-white shadow-lg shadow-purple-600/20', brand: 'text-purple-600 dark:text-purple-400' },
  };
  const theme = colors[accentColor] || colors.indigo;

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800">
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Shield size={20} className="text-white" />
          </div>
          <div>
            <p className="font-black text-white text-base tracking-wide leading-none">AURA</p>
            <p className={`text-[10px] font-bold mt-1 uppercase tracking-wider ${theme.brand}`}>
              {accentColor === 'indigo' ? 'Admin Portal' : accentColor === 'green' ? 'Team Leader' : 'My Dashboard'}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all text-left group ${
              activeSection === item.id 
                ? theme.active 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <item.icon size={18} className="shrink-0" />
              <span>{item.label}</span>
            </div>
            {/* Show badge on group chat if unread */}
            {item.id === 'groupchat' && chatUnread && (
              <span className="flex items-center justify-center bg-red-500 dark:bg-red-600 text-[10px] font-black text-white rounded-full h-5 w-5 shrink-0 shadow-sm animate-bounce">
                1
              </span>
            )}
          </button>
        ))}
      </nav>

      {currentUser && (
        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar initials={currentUser.avatar.initials} color={currentUser.avatar.color} size="sm" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate leading-tight">{currentUser.name}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider capitalize truncate mt-0.5">{currentUser.role === 'admin' ? 'HR Manager' : currentUser.role}</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-950/20 rounded-xl transition-all"
              title="Secure Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <button className="md:hidden fixed top-3 left-4 z-40 p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg shadow-md" onClick={() => setMobileOpen(!mobileOpen)}>
        <Menu size={20} />
      </button>

      {mobileOpen && <div className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40" onClick={() => setMobileOpen(false)} />}

      <aside className={`fixed md:static inset-y-0 left-0 z-50 md:z-auto w-64 bg-slate-900 flex flex-col h-full transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <SidebarContent />
      </aside>
    </>
  );
}

function TopHeader({ currentUser, title, chatUnread }) {
  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 shrink-0 z-20">
      <h1 className="text-lg font-black text-slate-900 dark:text-white pl-8 md:pl-0">{title}</h1>
      <div className="flex items-center gap-4 ml-auto">
        
        {/* Red Dot Highlight Notification Bell */}
        <button className="relative p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
          <Bell size={18} />
          {/* Notification highlight dot */}
          {chatUnread && (
            <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
          )}
        </button>

        {currentUser && (
          <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-800">
            <Avatar initials={currentUser.avatar.initials} color={currentUser.avatar.color} size="sm" />
            <div className="hidden sm:block">
              <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider capitalize mt-0.5">{currentUser.role === 'admin' ? 'HR Manager' : currentUser.role}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════════════════════
// GROUP CHAT COMPONENT
// ═══════════════════════════════════════════════════════════
function GroupChat({ state, dispatch, currentUser }) {
  const [typedMessage, setTypedMessage] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    // Clear unread status when this view opens
    dispatch({ type: 'CLEAR_CHAT_UNREAD' });
  }, [dispatch]);

  // Scroll to latest message
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => {
    scrollToBottom();
  }, [state.chatMessages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    dispatch({
      type: 'SEND_CHAT_MESSAGE',
      payload: {
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        text: typedMessage
      }
    });
    setTypedMessage('');
  };

  const getRoleBadge = (role) => {
    if (role === 'admin') return <span className="text-[9px] font-extrabold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 px-1.5 py-0.5 rounded uppercase">HR Admin</span>;
    if (role === 'teamlead') return <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 px-1.5 py-0.5 rounded uppercase">Lead</span>;
    return <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400 px-1.5 py-0.5 rounded uppercase">Team Member</span>;
  };

  return (
    <div className="card h-[calc(100vh-140px)] flex flex-col overflow-hidden bg-white dark:bg-slate-900 animate-fade-in border border-slate-200 dark:border-slate-800">
      {/* Chat header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white">
            <MessageSquare size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Aura Group Chat</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              All company chatroom active
            </p>
          </div>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
        {state.chatMessages.map(msg => {
          const isOwn = msg.senderId === currentUser.id;
          const matchedSender = state.employees.find(e => e.id === msg.senderId || e.email === msg.senderId);
          const initials = matchedSender?.avatar.initials || msg.senderName.split(' ').map(n=>n[0]).join('').toUpperCase();
          const color = matchedSender?.avatar.color || '#94a3b8';

          return (
            <div key={msg.id} className={`flex items-start gap-3 max-w-[80%] ${isOwn ? 'ml-auto flex-row-reverse' : ''}`}>
              <Avatar initials={initials} color={color} size="sm" />
              <div>
                <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'justify-end' : ''}`}>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-300">{msg.senderName}</span>
                  {getRoleBadge(msg.senderRole)}
                  <span className="text-[10px] text-slate-400">{msg.date}</span>
                </div>
                <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                  isOwn 
                    ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/10' 
                    : 'bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Input panel */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2">
        <input
          type="text"
          className="input-field flex-1 text-sm bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800"
          placeholder="Share something with the aura community..."
          value={typedMessage}
          onChange={e => setTypedMessage(e.target.value)}
        />
        <button
          type="submit"
          className="btn-primary py-2 px-4 flex items-center justify-center gap-1.5 shrink-0"
        >
          <Send size={15} />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// EMPLOYEE TABLE & CRUD (ADMIN)
// ═══════════════════════════════════════════════════════════
function EmployeeTable({ state, dispatch, vocab }) {
  const { employees, teams } = state;
  const addToast = useToast();

  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTeam, setFilterTeam] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);
  const PER_PAGE = 10;

  // Form state
  const emptyForm = { name: '', email: '', role: 'employee', department: '', team: '', salary: '', skills: '', joinDate: '', status: 'active' };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  const departments = useMemo(() => [...new Set(employees.map(e => e.department).filter(Boolean))], [employees]);

  const filtered = useMemo(() => {
    let data = employees.filter(e => e.role !== 'admin');
    if (search) data = data.filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase()));
    if (filterDept) data = data.filter(e => e.department === filterDept);
    if (filterStatus) data = data.filter(e => e.status === filterStatus);
    if (filterTeam) data = data.filter(e => e.team === filterTeam);
    data = [...data].sort((a, b) => {
      let valA, valB;
      if (sortBy === 'name') { valA = a.name; valB = b.name; }
      else if (sortBy === 'performance') { valA = a.performance.score; valB = b.performance.score; }
      else if (sortBy === 'points') { valA = a.gamification.points; valB = b.gamification.points; }
      else { valA = a.name; valB = b.name; }
      if (typeof valA === 'string') return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });
    return data;
  }, [employees, search, filterDept, filterStatus, filterTeam, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  useEffect(() => { setPage(1); }, [search, filterDept, filterStatus, filterTeam, sortBy, sortDir]);

  const handleSort = (col) => { if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortBy(col); setSortDir('asc'); } };

  const validateForm = (f) => {
    const errs = {};
    if (!f.name.trim()) errs.name = 'Name is required';
    if (!f.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errs.email = 'Invalid email';
    if (!f.role) errs.role = 'Role is required';
    if (!f.department.trim()) errs.department = 'Department is required';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateForm(form);
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    if (editEmployee) {
      dispatch({ type: 'EDIT_EMPLOYEE', payload: { ...editEmployee, ...form, salary: Number(form.salary) || editEmployee.salary } });
      addToast(`${form.name} updated successfully`, 'success');
      setEditEmployee(null);
    } else {
      dispatch({ type: 'ADD_EMPLOYEE', payload: form });
      addToast(`${form.name} added successfully`, 'success');
      setShowAddModal(false);
    }
    setForm(emptyForm);
    setFormErrors({});
  };

  const openEdit = (emp) => {
    setEditEmployee(emp);
    setForm({ name: emp.name, email: emp.email, role: emp.role, department: emp.department, team: emp.team || '', salary: String(emp.salary), skills: emp.skills.join(', '), joinDate: emp.joinDate, status: emp.status });
    setFormErrors({});
  };

  const handleDelete = (emp) => {
    if (deleteConfirm?.id === emp.id) {
      dispatch({ type: 'DELETE_EMPLOYEE', payload: { id: emp.id } });
      addToast(`${emp.name} removed`, 'info');
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(emp);
      setTimeout(() => setDeleteConfirm(prev => prev?.id === emp.id ? null : prev), 3000);
    }
  };

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <Minus size={12} className="text-slate-400" />;
    return sortDir === 'asc' ? <ArrowUp size={12} className="text-indigo-500" /> : <ArrowDown size={12} className="text-indigo-500" />;
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9 text-sm" placeholder="Search name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select className="input-field text-sm py-1.5" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
            <option value="">All Depts</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="input-field text-sm py-1.5" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="on-leave">On Leave</option>
            <option value="inactive">Inactive</option>
          </select>
          <select className="input-field text-sm py-1.5" value={filterTeam} onChange={e => setFilterTeam(e.target.value)}>
            <option value="">All Teams</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <button className="btn-primary whitespace-nowrap flex items-center gap-2" onClick={() => { setForm(emptyForm); setFormErrors({}); setShowAddModal(true); }}>
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Employee</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Dept / Team</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Role</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide cursor-pointer select-none" onClick={() => handleSort('performance')}>
                  <span className="flex items-center gap-1">{vocab.performanceScore || 'Performance Score'} <SortIcon col="performance" /></span>
                </th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide cursor-pointer select-none" onClick={() => handleSort('points')}>
                  <span className="flex items-center gap-1">Level <SortIcon col="points" /></span>
                </th>
                <th className="text-right px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginated.length === 0 ? (
                <tr><td colSpan={7}><EmptyState title="No employees found" message="Try adjusting your search or filters." /></td></tr>
              ) : paginated.map((emp, i) => {
                const team = teams.find(t => t.id === emp.team);
                const isDeletePending = deleteConfirm?.id === emp.id;
                return (
                  <tr key={emp.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${i % 2 === 1 ? 'bg-slate-50/50 dark:bg-slate-900/10' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar initials={emp.avatar.initials} color={emp.avatar.color} />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{emp.name}</p>
                          <p className="text-xs text-slate-400">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-700 dark:text-slate-300 font-medium">{emp.department}</p>
                      {team && <p className="text-xs text-slate-400 font-medium">{team.name}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-extrabold ${emp.role === 'teamlead' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'}`}>
                        {emp.role === 'teamlead' ? 'Team Lead' : 'Employee'}
                      </span>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={emp.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16"><ProgressBar value={emp.performance.score} /></div>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{emp.performance.score}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><LevelBadge points={emp.gamification.points} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => setViewEmployee(emp)} className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="View"><Eye size={15} /></button>
                        <button onClick={() => openEdit(emp)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded transition-colors" title="Edit"><Edit2 size={15} /></button>
                        <button onClick={() => { dispatch({ type: 'TOGGLE_STATUS', payload: { id: emp.id } }); addToast(`${emp.name} status updated`, 'info'); }}
                          className={`p-1.5 rounded transition-colors text-slate-400 ${emp.status === 'active' ? 'hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30' : 'hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'}`}
                          title={emp.status === 'active' ? 'Deactivate' : 'Activate'}>
                          {emp.status === 'active' ? <UserX size={15} /> : <UserCheck size={15} />}
                        </button>
                        <button onClick={() => handleDelete(emp)}
                          className={`p-1.5 rounded transition-colors ${isDeletePending ? 'bg-red-600 text-white animate-pulse' : 'text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30'}`}
                          title={isDeletePending ? 'Click again to confirm delete' : 'Delete'}>
                          {isDeletePending ? <Check size={15} /> : <Trash2 size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Showing {filtered.length === 0 ? 0 : (page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} employees
          </p>
          <div className="flex items-center gap-2">
            <button className="btn-secondary py-1 px-2.5 text-xs" disabled={page === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={14} /></button>
            <span className="text-xs text-slate-600 dark:text-slate-300 font-bold">Page {page} of {totalPages}</span>
            <button className="btn-secondary py-1 px-2.5 text-xs" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={14} /></button>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showAddModal || !!editEmployee} onClose={() => { setShowAddModal(false); setEditEmployee(null); setForm(emptyForm); setFormErrors({}); }} title={editEmployee ? `Edit: ${editEmployee.name}` : 'Add New Employee'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Full Name *</label>
              <input className="input-field" placeholder="e.g. Arjun Mehta" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Email Address *</label>
              <input type="email" className="input-field" placeholder="arjun@aura.co" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              {formErrors.email && <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Role *</label>
              <select className="input-field" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="employee">Employee</option>
                <option value="teamlead">Team Leader</option>
                <option value="admin">Admin</option>
              </select>
              {formErrors.role && <p className="text-red-500 text-xs mt-1">{formErrors.role}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Department *</label>
              <input className="input-field" placeholder="Engineering" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} />
              {formErrors.department && <p className="text-red-500 text-xs mt-1">{formErrors.department}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Team Assignment</label>
              <select className="input-field" value={form.team} onChange={e => setForm(f => ({ ...f, team: e.target.value }))}>
                <option value="">— No Team —</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Activity Status</label>
              <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="active">Active</option>
                <option value="on-leave">On Leave</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">{vocab.salary || 'Salary'} (₹)</label>
              <input type="number" className="input-field" placeholder="80000" value={form.salary} onChange={e => setForm(f => ({ ...f, salary: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Join Date</label>
              <input type="date" className="input-field" value={form.joinDate} onChange={e => setForm(f => ({ ...f, joinDate: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">Skills (comma-separated)</label>
            <input className="input-field" placeholder="React, Node.js, AWS" value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => { setShowAddModal(false); setEditEmployee(null); setForm(emptyForm); setFormErrors({}); }}>Cancel</button>
            <button type="submit" className="btn-primary">{editEmployee ? 'Update Employee' : 'Add Employee'}</button>
          </div>
        </form>
      </Modal>

      {/* View Profile Modal */}
      <Modal isOpen={!!viewEmployee} onClose={() => setViewEmployee(null)} title="Employee Profile" size="lg">
        {viewEmployee && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar initials={viewEmployee.avatar.initials} color={viewEmployee.avatar.color} size="xl" />
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{viewEmployee.name}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{viewEmployee.department} • {viewEmployee.email}</p>
                <div className="flex items-center gap-2 mt-2.5">
                  <StatusBadge status={viewEmployee.status} />
                  <LevelBadge points={viewEmployee.gamification.points} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Join Date', value: formatDate(viewEmployee.joinDate) },
                { label: vocab.salary || 'Salary', value: `₹${viewEmployee.salary?.toLocaleString()}` },
                { label: vocab.performanceScore || 'Performance Score', value: `${viewEmployee.performance.score}%` },
                { label: vocab.points || 'Points Balance', value: `${viewEmployee.gamification.points.toLocaleString()} pts` },
                { label: 'Attendance Metric', value: `${viewEmployee.performance.attendance}%` },
                { label: 'Badge Collection Count', value: `${viewEmployee.gamification.badges.length} badges` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">{label}</p>
                  <p className="font-extrabold text-slate-900 dark:text-white mt-1">{value}</p>
                </div>
              ))}
            </div>
            {viewEmployee.skills.length > 0 && (
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Acquired Professional Skills</p>
                <div className="flex flex-wrap gap-2">
                  {viewEmployee.skills.map(s => <span key={s} className="px-2.5 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 rounded-full text-xs font-semibold">{s}</span>)}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ORG CHART COMPONENT
// ═══════════════════════════════════════════════════════════
function OrgChart({ state }) {
  const { employees, teams } = state;
  const admin = employees.find(e => e.role === 'admin');
  const leads = employees.filter(e => e.role === 'teamlead');

  const OrgNode = ({ emp, isAdmin, isLead }) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const clockIn = state.attendanceChecks?.find(c => c.userId === emp.id && c.date === todayStr);
    const levelInfo = getLevel(emp.gamification.points);

    return (
      <div className={`group relative flex flex-col items-center text-center p-3 rounded-xl border-2 transition-all hover:shadow-lg ${
        isAdmin ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/20' : 
        isLead ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/20' : 
        'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
      }`}>
        {/* Status Dot */}
        {!isAdmin && (
          <span className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
            clockIn ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300 dark:bg-slate-700'
          }`} title={clockIn ? `Clocked in via ${clockIn.mode}` : 'Offline'} />
        )}
        
        <Avatar initials={emp.avatar.initials} color={emp.avatar.color} size={isAdmin ? 'lg' : 'md'} />
        <p className="text-xs font-black mt-2 text-slate-900 dark:text-white leading-tight">{emp.name}</p>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-0.5">{emp.department}</p>
        {isLead && <span className="mt-1.5 px-1.5 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/45 dark:text-emerald-300 text-[8px] font-black rounded uppercase">Lead</span>}
        
        {/* Hover detail popover */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur text-white text-[10px] p-3 rounded-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 shadow-xl z-30 border border-slate-800 text-left space-y-1.5 font-bold">
          <p className="text-xs font-black text-indigo-400 border-b border-slate-800 pb-1">{emp.name}</p>
          <div className="flex justify-between">
            <span className="text-slate-400">Level:</span>
            <span>{levelInfo.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Credits:</span>
            <span className="text-amber-400">{emp.gamification.points} pts</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Performance:</span>
            <span className="text-emerald-400">{emp.performance.score}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Daily Status:</span>
            <span className={clockIn ? 'text-emerald-400' : 'text-slate-400'}>
              {clockIn ? `Active (${clockIn.mode})` : 'Not Clocked In'}
            </span>
          </div>
          {emp.skills?.length > 0 && (
            <div className="pt-1.5 flex flex-wrap gap-1 border-t border-slate-800">
              {emp.skills.slice(0, 3).map(s => (
                <span key={s} className="px-1.5 py-0.5 bg-slate-800 rounded text-[8px] text-slate-300 font-semibold">{s}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in overflow-x-auto pb-4">
      <div className="min-w-[800px]">
        {/* Admin */}
        {admin && (
          <div className="flex justify-center mb-6">
            <div className="w-44"><OrgNode emp={admin} isAdmin /></div>
          </div>
        )}

        {/* Connector line */}
        <div className="flex justify-center mb-6">
          <div className="w-px h-8 bg-slate-300 dark:bg-slate-700" />
        </div>
        <div className="flex justify-center mb-6 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Team Leaders and their teams */}
        <div className="flex gap-4 justify-center">
          {leads.map(lead => {
            const team = teams.find(t => t.leadId === lead.id);
            const members = team ? employees.filter(e => team.memberIds.includes(e.id)) : [];
            return (
              <div key={lead.id} className="flex flex-col items-center gap-3">
                <div className="w-40">
                  <OrgNode emp={lead} isLead />
                </div>
                <div className="w-px h-6 bg-slate-300 dark:bg-slate-700" />
                <div className="flex flex-col gap-2">
                  {members.map(m => (
                    <div key={m.id} className="w-36"><OrgNode emp={m} /></div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// PERFORMANCE ANALYTICS
// ═══════════════════════════════════════════════════════════
function PerformanceAnalytics({ state, vocab }) {
  const { employees, teams } = state;

  const teamBarData = useMemo(() => teams.map(t => {
    const members = employees.filter(e => t.memberIds.includes(e.id) || e.id === t.leadId);
    const avg = members.length ? Math.round(members.reduce((s, e) => s + e.performance.score, 0) / members.length) : 0;
    return { name: t.name, avg, members: members.length };
  }), [employees, teams]);

  const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
  const lineData = months.map((m, i) => {
    const obj = { month: m };
    teams.forEach(t => {
      const members = employees.filter(e => t.memberIds.includes(e.id));
      const avg = members.length ? Math.round(members.reduce((s, e) => s + (e.performance.monthlyScores[i] || 0), 0) / members.length) : 0;
      obj[t.name] = avg;
    });
    return obj;
  });

  const statusData = useMemo(() => {
    const counts = { active: 0, 'on-leave': 0, inactive: 0 };
    employees.filter(e => e.role !== 'admin').forEach(e => { if (counts[e.status] !== undefined) counts[e.status]++; });
    return [
      { name: 'Active', value: counts.active, color: '#10b981' },
      { name: 'On Leave', value: counts['on-leave'], color: '#f59e0b' },
      { name: 'Inactive', value: counts.inactive, color: '#ef4444' },
    ].filter(d => d.value > 0);
  }, [employees]);

  const COLORS = ['#6366f1', '#10b981', '#f97316', '#ec4899'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Team Performance Comparison">
          {teamBarData.length === 0 ? <EmptyState title="No data" /> : (
            <BarChart data={teamBarData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip formatter={(v) => [`${v}%`, 'Avg Score']} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }} />
              <Bar dataKey="avg" name="Avg Performance" radius={[6, 6, 0, 0]}>
                {teamBarData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          )}
        </ChartContainer>

        <ChartContainer title="Monthly Performance Trends">
          {lineData.length === 0 ? <EmptyState title="No data" /> : (
            <LineChart data={lineData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }} formatter={(v) => [`${v}%`]} />
              <Legend />
              {teams.map((t, i) => <Line key={t.id} type="monotone" dataKey={t.name} stroke={COLORS[i]} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />)}
            </LineChart>
          )}
        </ChartContainer>

        <ChartContainer title="Employee Status Distribution">
          {statusData.length === 0 ? <EmptyState title="No data" /> : (
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }} />
              <Legend />
            </PieChart>
          )}
        </ChartContainer>

        <div className="card p-5">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-255 mb-4">Individual Performance Scores</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
            {employees.filter(e => e.role !== 'admin').sort((a, b) => b.performance.score - a.performance.score).map(emp => (
              <div key={emp.id} className="flex items-center gap-3">
                <Avatar initials={emp.avatar.initials} color={emp.avatar.color} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate mb-1">{emp.name}</p>
                  <ProgressBar value={emp.performance.score} />
                </div>
                <span className="text-xs font-black text-slate-600 dark:text-slate-350 w-9 text-right">{emp.performance.score}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ANNOUNCEMENTS SECTION
// ═══════════════════════════════════════════════════════════
function Announcements({ state, dispatch, isAdmin = false, currentUser }) {
  const addToast = useToast();
  const [form, setForm] = useState({ title: '', message: '', category: 'General' });
  const [formErrors, setFormErrors] = useState({});

  const catColors = {
    General: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    HR: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    Urgent: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.message.trim()) errs.message = 'Message is required';
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    dispatch({ type: 'ADD_ANNOUNCEMENT', payload: { ...form, author: currentUser.name, authorId: currentUser.id } });
    setForm({ title: '', message: '', category: 'General' });
    setFormErrors({});
    addToast('Announcement posted!', 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {isAdmin && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Post New Announcement</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <input className="input-field text-sm" placeholder="Announcement title..." value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              {formErrors.title && <p className="text-red-500 text-xs mt-1">{formErrors.title}</p>}
            </div>
            <div className="flex gap-3">
              <select className="input-field max-w-[160px] text-sm" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                <option value="General">General</option>
                <option value="HR">HR</option>
                <option value="Urgent">Urgent</option>
              </select>
              <button type="submit" className="btn-primary flex items-center gap-2"><Send size={15} /> Post</button>
            </div>
            <div>
              <textarea className="input-field text-sm" rows={3} placeholder="Write your announcement here..." value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
              {formErrors.message && <p className="text-red-500 text-xs mt-1">{formErrors.message}</p>}
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {state.announcements.length === 0 ? (
          <EmptyState icon={Bell} title="No announcements" message="Check back later for updates." />
        ) : state.announcements.map(ann => (
          <div key={ann.id} className="card p-4 border-l-4 border-indigo-500">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${catColors[ann.category] || catColors.General}`}>{ann.category}</span>
                  <span className="text-xs text-slate-400 font-semibold">{formatDate(ann.date)}</span>
                  <span className="text-xs text-slate-400 font-semibold">by {ann.author}</span>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base">{ann.title}</h4>
                <p className="text-sm text-slate-600 dark:text-slate-350 mt-1 leading-relaxed">{ann.message}</p>
              </div>
              {isAdmin && (
                <button onClick={() => { dispatch({ type: 'DELETE_ANNOUNCEMENT', payload: { id: ann.id } }); addToast('Announcement deleted', 'info'); }}
                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors shrink-0">
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// COMPENSATION & APPRAISAL WORKFLOW & VOCAB MANAGER (ADMIN)
// ═══════════════════════════════════════════════════════════
function CompensationAdminPanel({ state, dispatch, vocab }) {
  const addToast = useToast();
  const [vocabSalary, setVocabSalary] = useState(state.vocabulary.salary);
  const [vocabAppraisal, setVocabAppraisal] = useState(state.vocabulary.appraisal);
  const [vocabScore, setVocabScore] = useState(state.vocabulary.performanceScore);
  const [vocabPoints, setVocabPoints] = useState(state.vocabulary.points);

  const handleUpdateVocab = (e) => {
    e.preventDefault();
    dispatch({
      type: 'UPDATE_VOCABULARY',
      payload: {
        salary: vocabSalary,
        appraisal: vocabAppraisal,
        performanceScore: vocabScore,
        points: vocabPoints
      }
    });
    addToast('Site terminology vocabulary updated successfully!', 'success');
  };

  const handleApproveRequest = (req) => {
    dispatch({
      type: 'PROCESS_APPRAISAL_REQUEST',
      payload: {
        id: req.id,
        status: 'approved',
        updatedVocabKey: req.proposedVocabKey,
        updatedVocabVal: req.proposedVocabVal
      }
    });

    // Automatically synchronize dynamic values in states
    if (req.proposedVocabKey && req.proposedVocabVal) {
      if (req.proposedVocabKey === 'salary') setVocabSalary(req.proposedVocabVal);
      if (req.proposedVocabKey === 'appraisal') setVocabAppraisal(req.proposedVocabVal);
    }

    addToast(`Appraisal approved for ${req.employeeName}! Dynamic terms updated.`, 'success');
  };

  const handleRejectRequest = (reqId) => {
    dispatch({
      type: 'PROCESS_APPRAISAL_REQUEST',
      payload: { id: reqId, status: 'rejected' }
    });
    addToast('Appraisal request rejected.', 'warning');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Appraisal Requests Table */}
        <div className="card p-5 lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <DollarSign size={18} className="text-indigo-500" />
            Pending Appraisal Requests
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Review request raised by Team Leaders. Approving automatically revises employee base amount and applies vocab suggestions.</p>

          <div className="overflow-x-auto">
            {state.appraisalRequests.length === 0 ? (
              <EmptyState icon={DollarSign} title="No appraisal requests" message="All raised requests are processed." />
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-850/50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Employee</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">TL / Dept</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Proposed {vocab.salary}</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Suggest Vocab</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Status</th>
                    <th className="px-3 py-2 text-right text-xs font-bold text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.appraisalRequests.map(req => {
                    const isPending = req.status === 'pending';
                    return (
                      <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                        <td className="px-3 py-3">
                          <p className="font-bold text-slate-900 dark:text-white">{req.employeeName}</p>
                          <span className="text-[10px] text-slate-400 font-medium bg-slate-100 dark:bg-slate-850 px-1 py-0.5 rounded font-mono">Current: ₹{req.currentSalary.toLocaleString()}</span>
                          {req.reason && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 italic bg-slate-50 dark:bg-slate-950 p-2 rounded border border-slate-100 dark:border-slate-800 font-semibold leading-relaxed">
                              Reason: {req.reason}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <p className="text-slate-700 dark:text-slate-300 font-bold">{req.tlName}</p>
                          <p className="text-xs text-slate-400 font-medium">Engineering</p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-extrabold text-emerald-600 dark:text-emerald-400">₹{req.proposedSalary.toLocaleString()}</p>
                          <span className="text-[9px] text-indigo-500 font-bold">Hike Request</span>
                        </td>
                        <td className="px-3 py-3">
                          {req.proposedVocabKey ? (
                            <div>
                              <p className="text-xs font-bold text-indigo-400">{req.proposedVocabKey} →</p>
                              <p className="text-xs font-extrabold text-white">"{req.proposedVocabVal}"</p>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500 font-medium">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            req.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                            req.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400' :
                            'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                          }`}>{req.status}</span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          {isPending ? (
                            <div className="flex justify-end gap-1.5">
                              <button onClick={() => handleApproveRequest(req)} className="p-1 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded px-2 py-1">Approve</button>
                              <button onClick={() => handleRejectRequest(req.id)} className="p-1 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded px-2 py-1">Reject</button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500 font-medium italic">Processed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Vocabulary Terminology Customizer */}
        <div className="card p-5 space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Settings size={18} className="text-indigo-500 animate-spin-slow" />
            Website Vocabulary Controls
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Customize global terminology words instantly. The vocabulary updates tabs, headers, statistics, and tables dynamically!</p>

          <form onSubmit={handleUpdateVocab} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Salary Terminology</label>
              <input
                type="text"
                className="input-field text-sm"
                value={vocabSalary}
                onChange={e => setVocabSalary(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Appraisal Terminology</label>
              <input
                type="text"
                className="input-field text-sm"
                value={vocabAppraisal}
                onChange={e => setVocabAppraisal(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Performance Index Terminology</label>
              <input
                type="text"
                className="input-field text-sm"
                value={vocabScore}
                onChange={e => setVocabScore(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Gamification Points Terminology</label>
              <input
                type="text"
                className="input-field text-sm"
                value={vocabPoints}
                onChange={e => setVocabPoints(e.target.value)}
              />
            </div>

            <button type="submit" className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 font-bold text-sm">
              <Check size={16} /> Save Vocabulary Settings
            </button>
          </form>
        </div>
      </div>

      {/* Rewards Store Redemption Fulfillment Desk */}
      <div className="card p-5 space-y-4 border-slate-200 dark:border-slate-800 mt-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Gift size={18} className="text-indigo-500" />
          Reward Store Claim Fulfillments
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Monitor and fulfill premium vouchers claimed by employees using gamification points. Click "Fulfill & Dispatch" to update state and trigger dispatch codes.
        </p>

        <div className="overflow-x-auto">
          {state.vouchersRedeemed.length === 0 ? (
            <EmptyState icon={Gift} title="No redemptions" message="All reward store claims have been processed." />
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-850/50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Employee</th>
                  <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Reward Voucher</th>
                  <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Points Paid</th>
                  <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Unlock Code</th>
                  <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Status</th>
                  <th className="px-3 py-2 text-right text-xs font-bold text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.vouchersRedeemed.map(vr => {
                  const emp = state.employees.find(e => e.id === vr.userId);
                  const isPending = vr.status === 'pending';
                  return (
                    <tr key={vr.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          {emp && <Avatar initials={emp.avatar.initials} color={emp.avatar.color} size="sm" />}
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white leading-none">{emp ? emp.name : 'Unknown User'}</p>
                            <span className="text-[9px] text-slate-400 font-medium">ID: {vr.userId}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{vr.title}</p>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">Claimed {formatDate(vr.date)}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-extrabold text-indigo-650 dark:text-indigo-400">{vr.pointsPaid} pts</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-mono text-xs font-black bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded select-all">{vr.code}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          isPending ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                        }`}>
                          {isPending ? 'Pending Dispatch' : 'Fulfilled'}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        {isPending ? (
                          <button
                            onClick={() => {
                              dispatch({ type: 'FULFILL_VOUCHER', payload: { redemptionId: vr.id } });
                              addToast(`Voucher for ${emp ? emp.name : 'Employee'} fulfilled and dispatched!`, 'success');
                            }}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-2.5 py-1 rounded-lg shadow shadow-indigo-600/10"
                          >
                            Fulfill & Dispatch
                          </button>
                        ) : (
                          <span className="text-xs text-slate-500 font-medium italic flex items-center justify-end gap-1"><Check size={12} className="text-emerald-500" /> Dispatched</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// TEAM LEAD COMP MANAGEMENT
// ═══════════════════════════════════════════════════════════
function TeamLeadCompensation({ state, dispatch, teamMembers, currentUser, vocab }) {
  const addToast = useToast();
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [reqType, setReqType] = useState('Salary Hike');
  const [proposedSalary, setProposedSalary] = useState('');
  const [reason, setReason] = useState('');
  const [vocabKey, setVocabKey] = useState('');
  const [vocabVal, setVocabVal] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const raiseAppraisals = useMemo(() => {
    return state.appraisalRequests.filter(r => r.tlId === currentUser.id);
  }, [state.appraisalRequests, currentUser]);

  const handleSubmitRequest = (e) => {
    e.preventDefault();
    const errs = {};
    if (!selectedEmpId) errs.selectedEmpId = 'Please select a team member';
    if (!proposedSalary || Number(proposedSalary) <= 0) errs.proposedSalary = `Provide a valid target amount`;
    if (!reason.trim()) errs.reason = 'Please write a justification statement';
    if (vocabKey && !vocabVal.trim()) errs.vocabVal = 'Provide the value for website translation';

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const empObj = state.employees.find(x => x.id === selectedEmpId);
    dispatch({
      type: 'SUBMIT_APPRAISAL_REQUEST',
      payload: {
        tlId: currentUser.id,
        tlName: currentUser.name,
        employeeId: selectedEmpId,
        employeeName: empObj.name,
        type: reqType,
        currentSalary: empObj.salary,
        proposedSalary: Number(proposedSalary),
        reason,
        proposedVocabKey: vocabKey || null,
        proposedVocabVal: vocabKey ? vocabVal : null
      }
    });

    addToast(`Appraisal hike request submitted to HR for ${empObj.name}!`, 'success');
    setSelectedEmpId('');
    setProposedSalary('');
    setReason('');
    setVocabKey('');
    setVocabVal('');
    setFormErrors({});
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Raise Request Form */}
        <div className="card p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <TrendingUp size={18} className="text-emerald-500" />
            Raise appraisal Hike Request
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">Submit compensation appraisals for your team members. HR (Priya Sharma) must review and approve it.</p>

          <form onSubmit={handleSubmitRequest} className="space-y-4 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Target Employee *</label>
              <select className="input-field text-sm" value={selectedEmpId} onChange={e => { setSelectedEmpId(e.target.value); setFormErrors({}); }}>
                <option value="">Select team member...</option>
                {teamMembers.filter(e => e.id !== currentUser.id).map(e => (
                  <option key={e.id} value={e.id}>{e.name} (Current: ₹{e.salary.toLocaleString()})</option>
                ))}
              </select>
              {formErrors.selectedEmpId && <p className="text-red-500 text-xs mt-1 font-medium">{formErrors.selectedEmpId}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Appraisal Type</label>
                <select className="input-field text-sm" value={reqType} onChange={e => setReqType(e.target.value)}>
                  <option value="Salary Hike">Salary Appraisal</option>
                  <option value="Performance Bonus">Special Bonus</option>
                  <option value="Title Upgrade">Role Promotion</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Proposed {vocab.salary} *</label>
                <input
                  type="number"
                  className="input-field text-sm"
                  placeholder="e.g. 100000"
                  value={proposedSalary}
                  onChange={e => setProposedSalary(e.target.value)}
                />
                {formErrors.proposedSalary && <p className="text-red-500 text-xs mt-1 font-medium">{formErrors.proposedSalary}</p>}
              </div>
            </div>

            {/* Dynamic Vocabulary Proposal option */}
            <div className="bg-indigo-50/50 dark:bg-slate-950/40 p-3 rounded-2xl border border-indigo-100/30 dark:border-slate-800 space-y-3">
              <span className="text-[10px] font-extrabold uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">Website Vocabulary Suggestion</span>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">Suggest a site translation rewrite with this appraisal request! (Approved upon HR endorsement)</p>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <select className="input-field text-xs py-1 px-1.5" value={vocabKey} onChange={e => setVocabKey(e.target.value)}>
                    <option value="">— No change —</option>
                    <option value="salary">Change "{vocab.salary}"</option>
                    <option value="appraisal">Change "{vocab.appraisal}"</option>
                  </select>
                </div>
                {vocabKey && (
                  <div>
                    <input
                      type="text"
                      className="input-field text-xs py-1 px-1.5"
                      placeholder="e.g. Remuneration"
                      value={vocabVal}
                      onChange={e => setVocabVal(e.target.value)}
                    />
                    {formErrors.vocabVal && <p className="text-red-500 text-[10px] mt-0.5">{formErrors.vocabVal}</p>}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Reason & Achievements *</label>
              <textarea
                className="input-field text-sm"
                rows={3}
                placeholder="Explain why this team member deserves this appraisal..."
                value={reason}
                onChange={e => setReason(e.target.value)}
              />
              {formErrors.reason && <p className="text-red-500 text-xs mt-1 font-medium">{formErrors.reason}</p>}
            </div>

            <button type="submit" className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 font-bold text-sm">
              <Send size={15} /> Raise appraisal Request
            </button>
          </form>
        </div>

        {/* Requests Logs List */}
        <div className="card p-5 lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <List size={18} className="text-indigo-500" />
            Submitted Appraisal Logs
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Track the status of compensation files you have raised for your engineering members.</p>

          <div className="overflow-x-auto">
            {raiseAppraisals.length === 0 ? (
              <EmptyState icon={TrendingUp} title="No logs submitted yet" message="Use the left panel to raise an appraisal." />
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-850/50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Employee</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Proposed {vocab.salary}</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Vocab Suggestion</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Status</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {raiseAppraisals.map(req => (
                    <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                      <td className="px-3 py-3">
                        <p className="font-bold text-slate-900 dark:text-white">{req.employeeName}</p>
                        <span className="text-[10px] text-slate-400 font-medium">Baseline: ₹{req.currentSalary.toLocaleString()}</span>
                      </td>
                      <td className="px-3 py-3 font-extrabold text-indigo-500">₹{req.proposedSalary.toLocaleString()}</td>
                      <td className="px-3 py-3 text-xs font-semibold text-slate-500">
                        {req.proposedVocabKey ? `Suggest "${req.proposedVocabVal}"` : 'None'}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          req.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                          req.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400' :
                          'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                        }`}>{req.status}</span>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-400 font-bold">{formatDate(req.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MONTH END APPRAISAL AI ENGINE (ADMIN & TL)
// ═══════════════════════════════════════════════════════════
function MonthEndTLSection({ state, dispatch, teamMembers, currentUser }) {
  const addToast = useToast();
  const [selectedMonth, setSelectedMonth] = useState('May 2026');
  const [summary, setSummary] = useState('');
  const [errors, setErrors] = useState({});

  const handleSendReport = (e) => {
    e.preventDefault();
    if (!summary.trim()) {
      setErrors({ summary: 'Please compile month-end team comments' });
      return;
    }

    dispatch({
      type: 'SUBMIT_MONTH_REPORT',
      payload: {
        submittedBy: currentUser.id,
        teamId: currentUser.team,
        month: selectedMonth,
        summary
      }
    });

    addToast(`Month-end evaluation report for ${selectedMonth} submitted to HR Priya Sharma successfully!`, 'success');
    setSummary('');
    setErrors({});
  };

  const handleAutofillReport = () => {
    const teamEmps = teamMembers.filter(e => e.id !== currentUser.id);
    if (teamEmps.length === 0) {
      addToast('No team members found to compile report for.', 'warning');
      return;
    }
    
    let reportText = `MONTH-END SUMMARY FOR ${selectedMonth.toUpperCase()}\n`;
    reportText += `Submitted by Team Leader: ${currentUser.name}\n\n`;
    
    teamEmps.forEach((emp, index) => {
      const tasksAssigned = state.tasks.filter(t => t.assignedTo === emp.id);
      const completed = tasksAssigned.filter(t => t.status === 'completed').length;
      const total = tasksAssigned.length;
      
      reportText += `${index + 1}. ${emp.name} (${emp.skills.slice(0, 2).join(', ') || 'Engineer'}):\n`;
      reportText += `   - Performance Score: ${emp.performance.score}%\n`;
      reportText += `   - Tasks Completed: ${completed} of ${total}\n`;
      reportText += `   - Streak & Credits: ${emp.gamification.streak}-day active streak, ${emp.gamification.points} points\n`;
      reportText += `   - Evaluation Remarks: Showed outstanding technical drive and high-velocity deliverability in Q2 sprints. Meets all monthly attendance (${emp.performance.attendance}%) and excellence objectives.\n\n`;
    });

    setSummary(reportText);
    addToast('🪄 Team comments compiled and auto-filled!', 'success');
  };

  const handleDownloadReport = () => {
    const teamEmps = teamMembers.filter(e => e.id !== currentUser.id);
    if (teamEmps.length === 0) {
      addToast('No team members found to download report for.', 'warning');
      return;
    }

    let reportText = `==================================================\n`;
    reportText += `       AURA SYSTEM: MONTH-END PERFORMANCE REPORT\n`;
    reportText += `==================================================\n`;
    reportText += `Evaluation Cycle: ${selectedMonth}\n`;
    reportText += `Team Leader:      ${currentUser.name}\n`;
    reportText += `Department:       ${currentUser.department}\n`;
    reportText += `Date Generated:   ${new Date().toLocaleDateString()}\n`;
    reportText += `==================================================\n\n`;

    reportText += `I. TEAM SUMMARY METRICS:\n`;
    const avgPerf = Math.round(teamEmps.reduce((s, e) => s + e.performance.score, 0) / teamEmps.length);
    const avgAtt = Math.round(teamEmps.reduce((s, e) => s + e.performance.attendance, 0) / teamEmps.length);
    reportText += `- Total Team Members: ${teamEmps.length} Employees\n`;
    reportText += `- Average Performance Score: ${avgPerf}%\n`;
    reportText += `- Average Team Attendance:   ${avgAtt}%\n\n`;

    reportText += `II. INDIVIDUAL EMPLOYEE BREAKDOWN:\n\n`;
    teamEmps.forEach((emp) => {
      const tasksAssigned = state.tasks.filter(t => t.assignedTo === emp.id);
      const completed = tasksAssigned.filter(t => t.status === 'completed').length;
      const total = tasksAssigned.length;

      reportText += `--------------------------------------------------\n`;
      reportText += `Employee: ${emp.name} | Role: ${emp.skills.slice(0, 2).join(', ') || 'Software Engineer'}\n`;
      reportText += `--------------------------------------------------\n`;
      reportText += `- Performance Index:  ${emp.performance.score}%\n`;
      reportText += `- Sprint Tasks:       ${completed} completed / ${total} assigned\n`;
      reportText += `- Monthly Attendance: ${emp.performance.attendance}%\n`;
      reportText += `- Punctuality Index:  ${emp.performance.punctuality}%\n`;
      reportText += `- Gamification:       Rank #${emp.gamification.rank} | ${emp.gamification.points} points | ${emp.gamification.streak}-day streak\n`;
      reportText += `- Current Status:     ${emp.status.toUpperCase()}\n\n`;
    });

    reportText += `==================================================\n`;
    reportText += `               End of Report\n`;
    reportText += `==================================================\n`;

    // Download file
    const element = document.createElement("a");
    const file = new Blob([reportText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `team-performance-report-${selectedMonth.replace(' ', '-')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    addToast('📥 Performance report file (.txt) downloaded successfully!', 'success');
  };

  return (
    <div className="card p-5 space-y-4 animate-fade-in border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
        <FileText size={18} className="text-indigo-500" />
        Month-End Team performance Reports
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        Submit qualitative analysis reviews on individual team performance to HR Priya Sharma. Priya Sharma will run 
        <strong> AuraAI Appraiser </strong> to compute career score highlights and share the final analysis reports with your team.
      </p>

      <form onSubmit={handleSendReport} className="space-y-4 pt-3">
        <div className="max-w-xs">
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Evaluation Cycle Month</label>
          <select className="input-field text-sm" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
            <option value="May 2026">May 2026</option>
            <option value="June 2026">June 2026</option>
          </select>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Qualitative Team Feedback Summary</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleAutofillReport}
                className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-650 dark:text-indigo-400 px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
                title="Synthesize a comprehensive report automatically using current team metrics"
              >
                🪄 Quick Autofill Report
              </button>
              <button
                type="button"
                onClick={handleDownloadReport}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 animate-pulse"
                title="Download team performance report as a .txt file"
              >
                📥 Download Team Report (.txt)
              </button>
            </div>
          </div>
          <textarea
            className="input-field text-sm font-sans"
            rows={7}
            placeholder="Write month-end highlights or use the 'Quick Autofill Report' button above to synthesize data automatically from active sprint logs..."
            value={summary}
            onChange={e => setSummary(e.target.value)}
          />
          {errors.summary && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.summary}</p>}
        </div>

        <button type="submit" className="btn-primary py-2.5 px-6 flex items-center gap-2 font-bold text-sm shadow shadow-indigo-600/30">
          <Send size={15} /> Publish Month-End Report to HR
        </button>
      </form>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SEEK APPRAISAL SECTION (EMPLOYEE & TEAM LEAD SELF-REQUEST)
// ═══════════════════════════════════════════════════════════
function SeekAppraisalSection({ state, dispatch, currentUser, vocab }) {
  const addToast = useToast();
  const [proposedSalary, setProposedSalary] = useState('');
  const [reason, setReason] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const points = currentUser.gamification?.points || 0;
  const streak = currentUser.gamification?.streak || 0;
  
  const isPointsEligible = points > 3000;
  const isStreakEligible = streak >= 90;
  const isEligible = isPointsEligible && isStreakEligible;

  const handleCheatGrant = () => {
    dispatch({
      type: 'CH_CHEAT_ELIGIBILITY',
      payload: { employeeId: currentUser.id }
    });
    addToast('✨ Developer Cheat-Code: Granted 3,500 points and 90-day streak!', 'success');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isEligible) return;

    const errs = {};
    if (!proposedSalary || Number(proposedSalary) <= currentUser.salary) {
      errs.proposedSalary = `Proposed proposed rate must be greater than current (₹${currentUser.salary.toLocaleString()})`;
    }
    if (!reason.trim()) {
      errs.reason = 'You must mention the reason / achievements justification';
    }

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    dispatch({
      type: 'SUBMIT_APPRAISAL_REQUEST',
      payload: {
        tlId: 'self',
        tlName: 'Self-Requested (Eligible)',
        employeeId: currentUser.id,
        employeeName: currentUser.name,
        type: 'appraisal',
        currentSalary: currentUser.salary,
        proposedSalary: Number(proposedSalary),
        reason: reason.trim(),
        proposedVocabKey: null,
        proposedVocabVal: null
      }
    });

    addToast(`Appraisal request successfully submitted to HR Priya Sharma!`, 'success');
    setProposedSalary('');
    setReason('');
    setFormErrors({});
  };

  return (
    <div className="card p-6 space-y-6 animate-fade-in border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Target size={20} className="text-amber-500" />
            Seek Self-Initiated {vocab.appraisal || 'Appraisal'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-semibold">
            Employees with exceptional consistency and recognition can request an appraisal directly from HR.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCheatGrant}
          className="btn-success py-1.5 px-3 text-xs flex items-center gap-1.5 font-bold bg-amber-500 hover:bg-amber-600 border-none text-slate-950 rounded-xl"
        >
          ⚡ Dev Cheat: Grant Eligibility
        </button>
      </div>

      <div className="bg-slate-50 dark:bg-slate-950/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-800/80 space-y-4">
        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Self-Appraisal Eligibility Checklist</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`p-4 rounded-xl border flex items-center gap-3 ${isPointsEligible ? 'border-emerald-200 bg-emerald-500/5' : 'border-slate-200 dark:border-slate-800 bg-slate-100/5'}`}>
            <span className={`text-xl ${isPointsEligible ? 'text-emerald-500' : 'text-slate-400'}`}>
              {isPointsEligible ? '✅' : '🔒'}
            </span>
            <div>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-350">Gamification {vocab.points || 'Points'} &gt; 3,000</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Your Current: {points.toLocaleString()} points</p>
            </div>
          </div>

          <div className={`p-4 rounded-xl border flex items-center gap-3 ${isStreakEligible ? 'border-emerald-200 bg-emerald-500/5' : 'border-slate-200 dark:border-slate-800 bg-slate-100/5'}`}>
            <span className={`text-xl ${isStreakEligible ? 'text-emerald-500' : 'text-slate-400'}`}>
              {isStreakEligible ? '✅' : '🔒'}
            </span>
            <div>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-350">Active Streak of 3 Months (90+ Days)</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Your Current: {streak} days</p>
            </div>
          </div>
        </div>
      </div>

      {isEligible ? (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-850">
          <div className="p-3 bg-amber-500/5 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl text-xs font-bold flex items-center gap-2">
            🎉 Congratulations! You have unlocked self-initiated appraisal request access.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Current {vocab.salary || 'Salary'} (Monthly)</label>
              <input
                type="text"
                className="input-field text-sm bg-slate-50 dark:bg-slate-805 text-slate-500 cursor-not-allowed font-bold"
                value={`₹${currentUser.salary.toLocaleString()}`}
                disabled
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Proposed Target {vocab.salary || 'Salary'} *</label>
              <input
                type="number"
                placeholder="e.g. 75000"
                className="input-field text-sm"
                value={proposedSalary}
                onChange={e => setProposedSalary(e.target.value)}
              />
              {formErrors.proposedSalary && <p className="text-red-500 text-xs mt-1 font-semibold">{formErrors.proposedSalary}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Reason / Achievements Justification * (Mandatory)</label>
            <textarea
              rows={4}
              className="input-field text-sm font-sans"
              placeholder="Outline your outstanding accomplishments, completed sprints, streak milestone, and explain why you seek this appraisal..."
              value={reason}
              onChange={e => setReason(e.target.value)}
            />
            {formErrors.reason && <p className="text-red-500 text-xs mt-1 font-semibold">{formErrors.reason}</p>}
          </div>

          <button
            type="submit"
            className="btn-primary py-2.5 px-6 font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow shadow-indigo-600/30 flex items-center gap-2"
          >
            <Send size={15} /> Seek Appraisal from HR
          </button>
        </form>
      ) : (
        <div className="p-5 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/10">
          <span className="text-3xl">🔒</span>
          <h4 className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-200">Self-Appraisal Requests Locked</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Maintain your daily active streak and compile gamification points. Once you cross 3,000 points and a 90-day active streak, you can directly raise an appraisal request to HR.
          </p>
        </div>
      )}
    </div>
  );
}

function AIAppraiserAdminSection({ state, dispatch, vocab }) {
  const addToast = useToast();
  const [selectedReportId, setSelectedReportId] = useState('');
  const [evaluatingEmpId, setEvaluatingEmpId] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);

  // AI draft report
  const [aiDraft, setAiDraft] = useState(null);

  const selectedReport = state.monthEndReports.find(r => r.id === selectedReportId);

  const employeesInTeam = useMemo(() => {
    if (!selectedReport) return [];
    const teamObj = state.teams.find(t => t.id === selectedReport.teamId);
    return teamObj ? state.employees.filter(e => teamObj.memberIds.includes(e.id)) : [];
  }, [selectedReport, state.teams, state.employees]);

  const handleTriggerAI = () => {
    if (!evaluatingEmpId) return;
    setIsAnalyzing(true);
    setAnalysisStep(1);

    // Simulated multi-stage loader steps
    setTimeout(() => setAnalysisStep(2), 500);
    setTimeout(() => setAnalysisStep(3), 1000);
    setTimeout(() => setAnalysisStep(4), 1600);
    setTimeout(() => {
      const emp = state.employees.find(e => e.id === evaluatingEmpId);
      
      // Generate highly structured, customized, dynamic AI feedback text
      const strengthsList = emp.gamification.points > 1000 
        ? `${vocab.points || 'Points'} Streak champion, Task Punctuality, High Initiative`
        : 'Team collaboration, Consistent task deliveries, Strong core skills';
      
      const draft = {
        employeeId: emp.id,
        employeeName: emp.name,
        month: selectedReport.month,
        summary: `AuraAI has synthesized ${emp.name}'s May metrics: achieving an overall performance index of ${emp.performance.score}%, completing ${emp.performance.tasksCompleted} of ${emp.performance.tasksTotal} sprint tasks, and earning ${emp.gamification.points} credits. The analysis of Rohan Kapoor's submitted feedback indicates exceptional execution and consistent technical leadership.`,
        strengths: strengthsList,
        improvements: 'Deepening cloud infrastructure, leading code standards, peer reviews',
        recommendations: 'Promote to technical advisor track. Allocate 15% dedicated learning allowance for AWS certifications.',
      };

      setAiDraft(draft);
      setIsAnalyzing(false);
      setAnalysisStep(0);
      addToast('AuraAI Career Analysis report generated successfully!', 'success');
    }, 2200);
  };

  const handleShareEvaluation = () => {
    if (!aiDraft) return;
    dispatch({
      type: 'SHARE_AI_EVALUATION',
      payload: aiDraft
    });
    addToast(`AI appraisal card for ${aiDraft.employeeName} published and shared with employee!`, 'success');
    setAiDraft(null);
    setEvaluatingEmpId('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Reports Hub */}
        <div className="card p-5 space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm lg:col-span-1">
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <FileText size={18} className="text-indigo-500" />
            Submitted Team Reports
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Select a team report submitted by Team Leaders at the end of the month to begin AI evaluations.</p>

          <div className="space-y-3 pt-2">
            {state.monthEndReports.map(rep => {
              const teamObj = state.teams.find(t => t.id === rep.teamId);
              const leadObj = state.employees.find(e => e.id === rep.submittedBy);
              return (
                <button
                  key={rep.id}
                  onClick={() => {
                    setSelectedReportId(rep.id);
                    setEvaluatingEmpId('');
                    setAiDraft(null);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                    selectedReportId === rep.id 
                      ? 'border-indigo-500 bg-indigo-500/5 dark:bg-indigo-950/10' 
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-500 tracking-wider uppercase">{rep.month}</span>
                    <span className="text-[10px] text-slate-400 font-bold">{formatDate(rep.date)}</span>
                  </div>
                  <h4 className="font-extrabold text-slate-900 dark:text-white mt-1 text-sm">{teamObj?.name} Team Report</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-450 truncate mt-1">Submitted by: {leadObj?.name}</p>
                </button>
              );
            })}

            {state.monthEndReports.length === 0 && <EmptyState title="No submissions" />}
          </div>
        </div>

        {/* AI generator Workspace */}
        <div className="card p-5 lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles size={18} className="text-indigo-500 animate-pulse" />
            AuraAI Appraisal Evaluator Workspace
          </h3>

          {selectedReport ? (
            <div className="space-y-5">
              {/* Report Summary */}
              <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Submitted Team qualitative Comments</span>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 italic leading-relaxed font-sans">"{selectedReport.summary}"</p>
              </div>

              {/* Step 1: Select employee */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Select Employee to Evaluate</label>
                  <select className="input-field text-sm" value={evaluatingEmpId} onChange={e => { setEvaluatingEmpId(e.target.value); setAiDraft(null); }}>
                    <option value="">Select team member...</option>
                    {employeesInTeam.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} (Perf: {emp.performance.score}%)</option>
                    ))}
                  </select>
                </div>

                {evaluatingEmpId && !aiDraft && !isAnalyzing && (
                  <button
                    onClick={handleTriggerAI}
                    className="btn-primary py-2.5 px-6 font-bold text-sm flex items-center justify-center gap-2 shadow shadow-indigo-600/30"
                  >
                    <Sparkles size={15} /> Execute AuraAI Analysis
                  </button>
                )}
              </div>

              {/* Loading AI appraisal */}
              {isAnalyzing && (
                <div className="bg-slate-900 text-slate-300 p-5 rounded-2xl border border-slate-800 font-mono text-xs space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400 font-extrabold animate-pulse mb-3">
                    <Sparkles size={14} className="animate-spin" />
                    <span>AURA-AI appraiser pipeline running...</span>
                  </div>
                  <p className={analysisStep >= 1 ? "text-emerald-500 font-bold" : "text-slate-600 font-medium"}>
                    {analysisStep >= 1 ? "✔" : "⏳"} [Step 1/4] Retrieving employee dashboard performance indices... Done.
                  </p>
                  <p className={analysisStep >= 2 ? "text-emerald-500 font-bold" : "text-slate-600 font-medium"}>
                    {analysisStep >= 2 ? "✔" : "⏳"} [Step 2/4] Cross-correlating gamification logs and badge sets... Done.
                  </p>
                  <p className={analysisStep >= 3 ? "text-emerald-500 font-bold" : "text-slate-600 font-medium"}>
                    {analysisStep >= 3 ? "✔" : "⏳"} [Step 3/4] Modeling Rohan Kapoor's qualitative feedback... Done.
                  </p>
                  <p className={analysisStep >= 4 ? "text-emerald-500 font-bold" : "text-slate-600 font-medium"}>
                    {analysisStep >= 4 ? "✔" : "⏳"} [Step 4/4] Formulating career growth recommenders... Generating draft.
                  </p>
                </div>
              )}

              {/* AI generated appraisal Draft */}
              {aiDraft && (
                <div className="space-y-4 border border-indigo-500/20 dark:border-indigo-950 bg-indigo-500/[0.02] p-5 rounded-2xl animate-bounce-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-indigo-500 tracking-wider uppercase flex items-center gap-1">
                      <Sparkles size={13} className="text-indigo-400" />
                      AuraAI Appraised Draft ({aiDraft.month})
                    </span>
                    <span className="text-xs font-bold text-slate-400">{aiDraft.employeeName}</span>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1">Productivity Synthesized Summary</label>
                      <textarea
                        className="input-field text-sm"
                        rows={3}
                        value={aiDraft.summary}
                        onChange={e => setAiDraft({ ...aiDraft, summary: e.target.value })}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1">Key Strengths Highlighted</label>
                        <input
                          type="text"
                          className="input-field text-sm"
                          value={aiDraft.strengths}
                          onChange={e => setAiDraft({ ...aiDraft, strengths: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1">Actionable Growth Areas</label>
                        <input
                          type="text"
                          className="input-field text-sm"
                          value={aiDraft.improvements}
                          onChange={e => setAiDraft({ ...aiDraft, improvements: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1">Executive Career Path Recommendation</label>
                      <input
                        type="text"
                        className="input-field text-sm"
                        value={aiDraft.recommendations}
                        onChange={e => setAiDraft({ ...aiDraft, recommendations: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button onClick={() => setAiDraft(null)} className="btn-secondary text-xs">Reset Draft</button>
                    <button onClick={handleShareEvaluation} className="btn-success text-xs py-2 px-4 font-bold flex items-center gap-1">
                      <Check size={14} /> Approve & Share with Employee
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <EmptyState icon={Sparkles} title="Select a Month-End Report" message="Select a report file from the left column to run evaluations." />
          )}

        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// CREDENTIALS DIRECTORY (ADMIN)
// ═══════════════════════════════════════════════════════════
function AdminCredentialsDirectory({ state }) {
  const [search, setSearch] = useState('');
  const addToast = useToast();

  const list = useMemo(() => {
    return state.employees.filter(e => e.role !== 'admin');
  }, [state.employees]);

  const filtered = useMemo(() => {
    if (!search) return list;
    return list.filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase()));
  }, [list, search]);

  const handleCopy = (email) => {
    navigator.clipboard.writeText(email);
    addToast('Email copied to clipboard!', 'success');
  };

  return (
    <div className="card p-5 space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 shadow-sm animate-fade-in">
      <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
        <Lock size={18} className="text-indigo-500" />
        Credentials Directory
      </h3>
      <p className="text-xs text-slate-500">Provide these login credentials to employees and team leaders so they can access their secure portals. (All default passwords are <span className="font-bold text-indigo-500 dark:text-indigo-400">aura123</span>)</p>

      <div className="relative max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input-field pl-9 text-xs" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/40">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Name</th>
              <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Role</th>
              <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Email Credentials</th>
              <th className="px-3 py-2 text-left text-xs font-bold text-slate-500 uppercase">Default Password</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map(emp => (
              <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar initials={emp.avatar.initials} color={emp.avatar.color} size="sm" />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{emp.name}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{emp.department} Department</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                    emp.role === 'teamlead' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-slate-100 text-slate-650 dark:text-slate-405'
                  }`}>
                    {emp.role === 'teamlead' ? 'Team Lead' : 'Employee'}
                  </span>
                </td>
                <td className="px-3 py-3 font-semibold text-slate-700 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <span>{emp.email}</span>
                    <button onClick={() => handleCopy(emp.email)} className="text-[10px] text-indigo-500 hover:text-indigo-600 hover:underline">Copy</button>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span className="font-mono text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-450 px-2 py-1 rounded">aura123</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// EMPLOYEE AI INSIGHTS CERTIFICATE
// ═══════════════════════════════════════════════════════════
function EmployeeAICertificate({ state, currentUser, vocab }) {
  const userEvals = useMemo(() => {
    return state.aiEvaluations.filter(e => e.employeeId === currentUser.id);
  }, [state.aiEvaluations, currentUser]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card p-5 space-y-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Sparkles size={18} className="text-indigo-500 animate-pulse" />
          AuraAI Career appraisal Insights
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Access deep analytical evaluations compiled from month-end deliverables and professional supervisor appraisals. 
          Your goals and milestones are evaluated periodically by HR using <strong>AuraAI</strong>.
        </p>
      </div>

      {userEvals.length === 0 ? (
        <EmptyState icon={Sparkles} title="No shared insights yet" message="Appraisals will show up here once HR releases the reports." />
      ) : (
        <div className="space-y-6">
          {userEvals.map(evaluation => (
            <div key={evaluation.id} className="relative overflow-hidden rounded-3xl border-2 border-indigo-500/20 bg-slate-950 p-6 sm:p-8 text-white shadow-2xl">
              
              {/* glowing star accents */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-6 -mt-6" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -ml-6 -mb-6" />

              <div className="border border-indigo-500/25 rounded-2xl p-6 relative z-10 space-y-6">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-indigo-500/20 pb-4 gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">Performance Insights Report</span>
                    <h3 className="text-xl font-black text-white mt-0.5">{evaluation.month} Appraisal Summary</h3>
                  </div>
                  <div className="flex items-center gap-2 bg-indigo-900/35 border border-indigo-700/50 px-3.5 py-1.5 rounded-xl">
                    <Sparkles size={14} className="text-indigo-400 animate-spin-slow" />
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300">AuraAI Certified</span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-wider">Executive Performance Summary</span>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed font-sans font-medium">{evaluation.summary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                      <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">Major Achievements & Strengths</span>
                      <p className="text-xs text-slate-300 mt-2 font-semibold leading-relaxed">{evaluation.strengths}</p>
                    </div>

                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                      <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider">Recommended Career Milestones</span>
                      <p className="text-xs text-slate-300 mt-2 font-semibold leading-relaxed">{evaluation.improvements}</p>
                    </div>
                  </div>

                  <div className="border-t border-indigo-500/20 pt-4">
                    <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-wider">Executive Development Path Recommendation</span>
                    <p className="text-sm text-slate-300 mt-1 font-medium italic">"{evaluation.recommendations}"</p>
                  </div>
                </div>

                {/* Footer seal */}
                <div className="flex justify-between items-center pt-4 border-t border-indigo-500/20 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  <span>Authorized HR Appraiser: Priya Sharma</span>
                  <span>Appraisal Key: {evaluation.id.toUpperCase()}</span>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// REWARDS & VOUCHER STORE
// ═══════════════════════════════════════════════════════════
function VoucherStore({ state, dispatch, currentUser, vocab }) {
  const addToast = useToast();
  const [redeemedCodeModal, setRedeemedCodeModal] = useState(null);

  const points = currentUser.gamification.points;

  const handleRedeem = (voucher) => {
    if (points < voucher.cost) {
      addToast(`Insufficient points. Need ${voucher.cost - points} more points to redeem.`, 'error');
      return;
    }

    dispatch({
      type: 'REDEEM_VOUCHER',
      payload: {
        userId: currentUser.id,
        voucherId: voucher.id,
        cost: voucher.cost,
        title: voucher.title
      }
    });

    const code = `${voucher.title.split(' ').map(w => w[0]).join('').toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setRedeemedCodeModal({
      ...voucher,
      code
    });

    addToast(`Voucher redeemed successfully!`, 'success');
  };

  const redeemedLogs = useMemo(() => {
    return state.vouchersRedeemed.filter(v => v.userId === currentUser.id);
  }, [state.vouchersRedeemed, currentUser]);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Overview stats header */}
      <div className="card p-5 flex items-center justify-between bg-gradient-to-r from-purple-900/10 to-indigo-900/5 border border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">Aura Premium Rewards Store</h3>
          <p className="text-xs text-slate-500 dark:text-slate-450 mt-1">Redeem your hard-earned dynamic {vocab.points || 'Points'} for fantastic flight vouchers, luxury retreats, and shopping gifts!</p>
        </div>
        <div className="bg-indigo-600 text-white px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/25 flex flex-col items-center">
          <span className="text-xs uppercase font-extrabold tracking-wider opacity-85">Available Points</span>
          <span className="text-2xl font-black mt-0.5">{points.toLocaleString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Vouchers Grid List */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Redeem Premium Vouchers</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VOUCHER_LIST.map(voucher => {
              const canRedeem = points >= voucher.cost;
              const progressPct = clamp((points / voucher.cost) * 100);

              return (
                <div key={voucher.id} className="card p-4 flex flex-col justify-between hover:shadow-md transition-shadow border border-slate-200 dark:border-slate-850">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-indigo-500 uppercase bg-indigo-50 dark:bg-indigo-950/45 px-2 py-0.5 rounded tracking-wide">{voucher.category}</span>
                      <span className="text-xs text-slate-500 font-bold">{voucher.provider}</span>
                    </div>
                    <div className="flex items-start gap-3 mt-2">
                      <span className="text-3xl select-none">{voucher.img}</span>
                      <div>
                        <h5 className="font-extrabold text-slate-900 dark:text-white text-sm">{voucher.title}</h5>
                        <p className="text-xs text-slate-550 dark:text-slate-450 mt-1 leading-snug">{voucher.desc}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-850 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-500">Points Cost</span>
                      <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">{voucher.cost} pts</span>
                    </div>
                    
                    {!canRedeem && (
                      <div className="space-y-1">
                        <ProgressBar value={progressPct} color="purple" height="h-1.5" />
                        <p className="text-[10px] text-slate-450 text-right">{progressPct}% of goal</p>
                      </div>
                    )}

                    <button
                      disabled={!canRedeem}
                      onClick={() => handleRedeem(voucher)}
                      className={`w-full py-2 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                        canRedeem 
                          ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow shadow-indigo-600/20' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-650 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag size={13} />
                      <span>Redeem Voucher</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Redeemed Log History */}
        <div className="card p-5 space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 shadow-sm">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Gift size={16} className="text-indigo-500" />
            My Redeemed Coupons
          </h4>
          <p className="text-xs text-slate-500">View unlocked promo codes to redeem at checkout on external platforms.</p>

          <div className="space-y-3 pt-2">
            {redeemedLogs.map(log => {
              const isPending = log.status === 'pending';
              return (
                <div key={log.id} className="p-3.5 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-extrabold text-slate-900 dark:text-white text-xs">{log.title}</h5>
                      <p className="text-[10px] text-slate-500 mt-0.5">{formatDate(log.date)} • -{log.pointsPaid} pts</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                      isPending ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                    }`}>
                      {isPending ? 'Pending HR' : 'Dispatched'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Promo Code</span>
                    <span className="font-mono text-[11px] font-black text-indigo-650 dark:text-indigo-400 select-all">{log.code}</span>
                  </div>
                </div>
              );
            })}

            {redeemedLogs.length === 0 && <EmptyState icon={Gift} title="No rewards redeemed yet" message="Redeem premium travel and dining vouchers using points." />}
          </div>
        </div>

      </div>

      {/* Redeemed Code Modal popup */}
      <Modal isOpen={!!redeemedCodeModal} onClose={() => setRedeemedCodeModal(null)} title="Voucher Redeemed Unlocked!" size="md">
        {redeemedCodeModal && (
          <div className="text-center space-y-4 py-4">
            <span className="text-5xl">{redeemedCodeModal.img}</span>
            <h4 className="text-lg font-black text-slate-900 dark:text-white mt-3">Congratulations! Unlocked Successfully</h4>
            <p className="text-sm text-slate-500">{redeemedCodeModal.title}</p>
            
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border-2 border-dashed border-indigo-500/40 max-w-xs mx-auto">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Promotion Code</span>
              <p className="text-xl font-mono font-black text-indigo-600 dark:text-indigo-400 mt-1 select-all">{redeemedCodeModal.code}</p>
            </div>

            <p className="text-xs text-slate-400 px-4 leading-normal mt-2">Use this code during checkout on the brand's partner platform ({redeemedCodeModal.provider}) to redeem credits.</p>
            <button onClick={() => setRedeemedCodeModal(null)} className="btn-primary py-2 px-6 mt-4 text-xs font-bold">Awesome, Got it!</button>
          </div>
        )}
      </Modal>

    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ADMIN PORTAL
// ═══════════════════════════════════════════════════════════
function AdminOverview({ state, dispatch, currentUser, vocab }) {
  const { employees, teams, tasks, announcements } = state;
  const emps = employees.filter(e => e.role !== 'admin');
  const active = emps.filter(e => e.status === 'active').length;
  const onLeave = emps.filter(e => e.status === 'on-leave').length;
  const inactive = emps.filter(e => e.status === 'inactive').length;
  const avgPerf = Math.round(emps.reduce((s, e) => s + e.performance.score, 0) / (emps.length || 1));
  const overdueTasks = tasks.filter(t => t.status === 'overdue').length;

  // Dropdown states for EOTM and EOTY settings
  const nonAdmins = useMemo(() => employees.filter(e => e.role !== 'admin'), [employees]);

  return (
    <div className="space-y-6 animate-fade-in">
      <RecognitionsPodium state={state} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Employees" value={emps.length} icon={Users} color="indigo" sub={`${teams.length} teams`} />
        <StatCard label="Active" value={active} icon={UserCheck} color="green" sub={`${onLeave} on leave, ${inactive} inactive`} />
        <StatCard label={`${vocab.performanceScore || 'Avg Performance'}`} value={`${avgPerf}%`} icon={TrendingUp} color="blue" trend={2} />
        <StatCard label="Overdue Tasks" value={overdueTasks} icon={AlertCircle} color={overdueTasks > 0 ? 'red' : 'green'} sub="need attention" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Team Snapshot & EOTM selector widget */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Team Snapshot</h3>
            <div className="space-y-3">
              {teams.map(t => {
                const members = employees.filter(e => t.memberIds.includes(e.id));
                const avg = members.length ? Math.round(members.reduce((s, e) => s + e.performance.score, 0) / members.length) : 0;
                const lead = employees.find(e => e.id === t.leadId);
                return (
                  <div key={t.id} className="flex items-center gap-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                        <span className="text-xs font-bold text-slate-500">{avg}%</span>
                      </div>
                      <ProgressBar value={avg} color={avg >= 85 ? 'green' : avg >= 70 ? 'indigo' : 'amber'} />
                    </div>
                    {lead && <Avatar initials={lead.avatar.initials} color={lead.avatar.color} size="sm" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* HR settings for EOTM and EOTY */}
          <div className="card p-5 space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Trophy size={16} className="text-amber-500" />
              Configure Company Recognitions
            </h3>
            <p className="text-xs text-slate-500">Select which team member holds the Employee of the Month/Year. The podium updates instantly across all employee dashboards.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Select Employee of the Month</label>
                <select
                  className="input-field text-sm"
                  value={state.eotmId}
                  onChange={e => dispatch({ type: 'UPDATE_EOTM_EOTY', payload: { eotmId: e.target.value } })}
                >
                  {nonAdmins.map(emp => <option key={emp.id} value={emp.id}>{emp.name} ({emp.department})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Select Employee of the Year</label>
                <select
                  className="input-field text-sm"
                  value={state.eotyId}
                  onChange={e => dispatch({ type: 'UPDATE_EOTM_EOTY', payload: { eotyId: e.target.value } })}
                >
                  {nonAdmins.map(emp => <option key={emp.id} value={emp.id}>{emp.name} ({emp.department})</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Workforce Wellness Sentiment */}
          <div className="card p-5 space-y-4 border-slate-205 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Heart size={16} className="text-pink-500" />
                Workforce Sentiment Index
              </h3>
              <p className="text-[10px] text-slate-500 font-semibold mt-1">Anonymized workforce happiness tracking</p>
            </div>

            {(() => {
              const todayStr = new Date().toISOString().split('T')[0];
              const todayMoods = state.moodLogs?.filter(log => log.date === todayStr) || [];
              
              const moodScores = {
                '😄 Great': 100,
                '🙂 Good': 80,
                '😐 Okay': 60,
                '😔 Stressed': 40,
                '😴 Tired': 30
              };

              let totalScore = 0;
              let moodCounts = { '😄': 0, '🙂': 0, '😐': 0, '😔': 0, '😴': 0 };
              
              if (todayMoods.length > 0) {
                todayMoods.forEach(log => {
                  const score = moodScores[log.mood] || 60;
                  totalScore += score;
                  const char = log.mood.split(' ')[0];
                  if (moodCounts[char] !== undefined) {
                    moodCounts[char]++;
                  }
                });
              }

              const sentimentIndex = todayMoods.length > 0 ? Math.round(totalScore / todayMoods.length) : 75;

              return (
                <div className="space-y-4">
                  <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-850 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="text-3xl font-black text-pink-650 dark:text-pink-400">
                      {sentimentIndex}%
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white">Average Happiness</p>
                      <p className="text-[10px] text-slate-455 font-semibold mt-0.5">
                        {sentimentIndex >= 80 ? '😄 Optimistic & Energetic' : sentimentIndex >= 60 ? '🙂 Balanced & Productive' : '😔 High Burnout Risk'}
                      </p>
                    </div>
                  </div>

                  {/* Mood Distribution */}
                  <div className="space-y-2">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Daily Mood Distribution</span>
                    <div className="flex gap-2">
                      {Object.entries(moodCounts).map(([emoji, count]) => (
                        <div key={emoji} className="flex-1 flex flex-col items-center p-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-xl">
                          <span className="text-base select-none">{emoji}</span>
                          <span className="text-xs font-black text-slate-700 dark:text-slate-300 mt-1">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Active Duty Status Desk */}
          <div className="card p-5 space-y-4 border-slate-205 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <UserCheck size={16} className="text-emerald-500" />
                Active Workforce Clock-Ins
              </h3>
              <p className="text-[10px] text-slate-500 font-semibold mt-1">Real-time attendance & locations</p>
            </div>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {(() => {
                const todayStr = new Date().toISOString().split('T')[0];
                const activeChecks = state.attendanceChecks?.filter(check => check.date === todayStr) || [];
                
                if (activeChecks.length === 0) {
                  return <EmptyState icon={UserCheck} title="Desk is empty" message="No employee clock-ins registered yet today." />;
                }

                return activeChecks.map(check => {
                  const emp = state.employees.find(e => e.id === check.userId);
                  if (!emp) return null;
                  return (
                    <div key={check.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar initials={emp.avatar.initials} color={emp.avatar.color} size="sm" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">{emp.name}</p>
                          <p className="text-[9px] text-slate-400 font-semibold mt-0.5">{check.time}</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/45 dark:text-emerald-350 text-[9px] font-extrabold rounded-lg flex items-center gap-1 shrink-0">
                        {check.mode === 'Remote' ? '🏠 Remote' : check.mode === 'On-Site' ? '🏢 On-Site' : '✈️ Hybrid'}
                      </span>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// DYNAMIC TEAM INITIATIVE BUILDER
// ═══════════════════════════════════════════════════════════
function TeamBuilder({ state, dispatch }) {
  const addToast = useToast();
  const [selectedDept, setSelectedDept] = useState('');
  const [requiredSkill, setRequiredSkill] = useState('');
  const [minPerfScore, setMinPerfScore] = useState(70);
  const [recommendations, setRecommendations] = useState([]);
  const [proposalDraft, setProposalDraft] = useState('');

  // Extract all existing unique skills in company
  const allSkills = useMemo(() => {
    const skills = new Set();
    state.employees.forEach(e => e.skills?.forEach(s => skills.add(s)));
    return [...skills];
  }, [state.employees]);

  const handleBuildTeam = (e) => {
    e.preventDefault();

    let candidates = state.employees.filter(e => e.role !== 'admin');

    if (selectedDept) {
      candidates = candidates.filter(e => e.department === selectedDept);
    }

    if (requiredSkill) {
      candidates = candidates.filter(e => 
        e.skills?.some(s => s.toLowerCase() === requiredSkill.toLowerCase())
      );
    }

    candidates = candidates.filter(e => e.performance.score >= minPerfScore);

    // Sort by points (gamification rank) and performance score
    candidates = [...candidates].sort((a, b) => b.performance.score - a.performance.score);

    setRecommendations(candidates);

    if (candidates.length > 0) {
      addToast(`Found ${candidates.length} matching candidates!`, 'success');
      
      const names = candidates.map((c, i) => `${i + 1}. ${c.name} (${c.department} - Perf Index: ${c.performance.score}%)`).join('\n');
      setProposalDraft(`📢 *New Project Initiative Team Recommendation*\n\nTarget skill: ${requiredSkill || 'General'}\nMin Performance: ${minPerfScore}%\n\nDrafted Candidates:\n${names}\n\nDrafted by AuraHR System Appraiser.`);
    } else {
      addToast('No candidates found matching the criteria.', 'warning');
      setProposalDraft('');
    }
  };

  const handleShareProposal = () => {
    if (!proposalDraft) return;
    dispatch({
      type: 'SEND_CHAT_MESSAGE',
      payload: {
        senderId: 'admin-1',
        senderName: 'Priya Sharma (AuraAI)',
        senderRole: 'admin',
        text: proposalDraft
      }
    });
    addToast('Initiative team proposal posted to Aura Group Chat!', 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card p-5 bg-gradient-to-r from-indigo-900/10 to-purple-900/5 border border-slate-200 dark:border-slate-800">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Zap size={18} className="text-indigo-500 animate-pulse" />
          AuraHR Smart Initiative Team Builder
        </h3>
        <p className="text-xs text-slate-550 dark:text-slate-400 mt-1 leading-relaxed">
          Leverage real-time employee data (skills, gamification points, and performance scores) to search and compile recommended task force teams for new company initiatives.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Search Panel Card */}
        <div className="card p-5 space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Search Filters</h4>
          
          <form onSubmit={handleBuildTeam} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">Target Department</label>
              <select
                className="input-field text-sm"
                value={selectedDept}
                onChange={e => setSelectedDept(e.target.value)}
              >
                <option value="">All Departments</option>
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">Required Technical Skill</label>
              <select
                className="input-field text-sm"
                value={requiredSkill}
                onChange={e => setRequiredSkill(e.target.value)}
              >
                <option value="">Any Technical Skill</option>
                {allSkills.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">Minimum Performance Score ({minPerfScore}%)</label>
              <input
                type="range"
                min="50"
                max="95"
                step="5"
                className="w-full accent-indigo-600 cursor-pointer"
                value={minPerfScore}
                onChange={e => setMinPerfScore(Number(e.target.value))}
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1">
                <span>50% (Standard Performance)</span>
                <span>95% (High Elite)</span>
              </div>
            </div>

            <button type="submit" className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 font-bold text-sm">
              <Search size={14} /> Recommended Matches
            </button>
          </form>
        </div>

        {/* Results Desk */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Candidate Recommendations</h4>
            
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {recommendations.length === 0 ? (
                <EmptyState icon={Users} title="Ready to search" message="Select your target department or skills and click Recommended Matches." />
              ) : (
                recommendations.map((cand, idx) => (
                  <div key={cand.id} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <Avatar initials={cand.avatar.initials} color={cand.avatar.color} size="md" />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-extrabold text-sm text-slate-900 dark:text-white">{cand.name}</p>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/45 text-indigo-700 dark:text-indigo-300 rounded font-mono">Rank #{idx+1}</span>
                        </div>
                        <p className="text-[11px] text-slate-505 font-semibold mt-0.5">{cand.department} • Level: {getLevel(cand.gamification.points).name}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {cand.skills.map(s => (
                            <span key={s} className="text-[9px] font-extrabold px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-slate-500">{s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right flex flex-col items-end gap-1">
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-450">{cand.performance.score}% Performance</span>
                      <span className="text-[10px] text-slate-400 font-bold">{cand.gamification.points} credits</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Proposal draft panel */}
          {proposalDraft && (
            <div className="card p-5 space-y-4 border-dashed border-2 border-indigo-500/30 bg-indigo-500/[0.01]">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Draft Initiative Recommendation</h4>
                <button
                  onClick={handleShareProposal}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-1.5 px-3.5 rounded-lg flex items-center gap-1.5 shadow shadow-indigo-600/10 transition-all"
                >
                  <Send size={12} /> Share to Group Chat
                </button>
              </div>
              <textarea
                className="w-full h-32 p-3 bg-slate-950/40 border border-slate-850 rounded-2xl text-xs font-mono font-bold leading-normal text-slate-350 focus:outline-none"
                readOnly
                value={proposalDraft}
              />
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

function AdminPortal({ state, dispatch, currentUser, onLogout }) {
  const [section, setSection] = useState('overview');
  const vocab = state.vocabulary;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'orgchart', label: 'Org Chart', icon: Users },
    { id: 'teambuilder', label: 'Initiative Builder', icon: Zap },
    { id: 'employees', label: 'Employees', icon: Briefcase },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'appraisal', label: `Comp & ${vocab.appraisal || 'Appraisal'}`, icon: DollarSign },
    { id: 'aiAppraiser', label: 'AI Appraiser', icon: Sparkles },
    { id: 'credentials', label: 'Credentials Directory', icon: Lock },
    { id: 'groupchat', label: 'Group Chat', icon: MessageSquare },
    { id: 'announcements', label: 'Announcements', icon: Bell },
  ];

  const SECTIONS = {
    overview: 'HR Overview',
    orgchart: 'Org Chart',
    teambuilder: 'AI-Powered Initiative Builder',
    employees: 'Employee Management',
    analytics: 'Performance Analytics',
    appraisal: `Compensation & ${vocab.appraisal || 'Appraisal'} Management`,
    aiAppraiser: 'AuraAI Evaluation Hub',
    credentials: 'Login Credentials Directory',
    groupchat: 'Aura Group Chat',
    announcements: 'Corporate Announcements'
  };

  return (
    <div className="flex h-[calc(100vh-40px)]">
      <Sidebar
        navItems={navItems}
        activeSection={section}
        onNavigate={setSection}
        currentUser={currentUser}
        accentColor="indigo"
        chatUnread={state.chatUnread}
        onLogout={onLogout}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopHeader currentUser={currentUser} title={SECTIONS[section]} chatUnread={state.chatUnread} />
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950/20">
          {section === 'overview' && <AdminOverview state={state} dispatch={dispatch} currentUser={currentUser} vocab={vocab} />}
          {section === 'orgchart' && <OrgChart state={state} />}
          {section === 'teambuilder' && <TeamBuilder state={state} dispatch={dispatch} />}
          {section === 'employees' && <EmployeeTable state={state} dispatch={dispatch} vocab={vocab} />}
          {section === 'analytics' && <PerformanceAnalytics state={state} vocab={vocab} />}
          {section === 'appraisal' && <CompensationAdminPanel state={state} dispatch={dispatch} vocab={vocab} />}
          {section === 'aiAppraiser' && <AIAppraiserAdminSection state={state} dispatch={dispatch} vocab={vocab} />}
          {section === 'credentials' && <AdminCredentialsDirectory state={state} />}
          {section === 'groupchat' && <GroupChat state={state} dispatch={dispatch} currentUser={currentUser} />}
          {section === 'announcements' && <Announcements state={state} dispatch={dispatch} isAdmin={true} currentUser={currentUser} />}
        </main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// TEAM LEADER PORTAL
// ═══════════════════════════════════════════════════════════
function TaskManagement({ state, dispatch, teamId, allowedEmployees, isTeamLead, vocab }) {
  const addToast = useToast();
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const emptyForm = { title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '', pointsReward: '25' };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  const tasks = useMemo(() => {
    let t = teamId ? state.tasks.filter(t => t.team === teamId) : state.tasks;
    if (filterStatus) t = t.filter(x => x.status === filterStatus);
    if (filterPriority) t = t.filter(x => x.priority === filterPriority);
    if (filterAssignee) t = t.filter(x => x.assignedTo === filterAssignee);
    return t;
  }, [state.tasks, teamId, filterStatus, filterPriority, filterAssignee]);

  const validateTask = (f) => {
    const errs = {};
    if (!f.title.trim()) errs.title = 'Title required';
    if (!f.assignedTo) errs.assignedTo = 'Assign to someone';
    if (!f.dueDate) errs.dueDate = 'Due date required';
    return errs;
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    const errs = validateTask(form);
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    dispatch({ type: 'ADD_TASK', payload: { ...form, team: teamId || form.team, status: 'pending', pointsReward: Number(form.pointsReward) || 25 } });
    addToast('Task created!', 'success');
    setForm(emptyForm);
    setFormErrors({});
    setShowAddModal(false);
  };

  const handleMarkComplete = (task) => {
    if (task.status === 'completed') return;
    dispatch({ type: 'UPDATE_TASK_STATUS', payload: { taskId: task.id, status: 'completed', awardPoints: true } });
    addToast(`Task completed! +${task.pointsReward} ${vocab.points || 'Points'} awarded`, 'success');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="flex gap-2 flex-wrap">
          <select className="input-field text-sm py-1.5" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="input-field text-sm py-1.5" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
            <option value="">All Priority</option>
            {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="input-field text-sm py-1.5" value={filterAssignee} onChange={e => setFilterAssignee(e.target.value)}>
            <option value="">All Members</option>
            {allowedEmployees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        {isTeamLead && (
          <button className="btn-primary flex items-center gap-2 ml-auto" onClick={() => { setForm(emptyForm); setFormErrors({}); setShowAddModal(true); }}>
            <Plus size={16} /> Assign Task
          </button>
        )}
      </div>

      {tasks.length === 0 ? <EmptyState icon={CheckCircle} title="No tasks" message="No tasks match your filters." /> : (
        <div className="space-y-2">
          {tasks.map(task => {
            const assignee = state.employees.find(e => e.id === task.assignedTo);
            const daysLeft = getDaysLeft(task.dueDate);
            const isOverdue = task.status !== 'completed' && daysLeft < 0;
            return (
              <div key={task.id} className={`card p-4 flex items-start gap-4 ${isOverdue ? 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10' : ''}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${PRIORITY_CONFIG[task.priority]?.cls}`}>{PRIORITY_CONFIG[task.priority]?.label}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_CONFIG[task.status]?.cls}`}>{STATUS_CONFIG[task.status]?.label}</span>
                    {isOverdue && <span className="text-xs font-bold text-red-600 dark:text-red-400">OVERDUE</span>}
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white text-base">{task.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{task.description}</p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-slate-555 dark:text-slate-400 font-semibold">
                    {assignee && (
                      <div className="flex items-center gap-1.5">
                        <Avatar initials={assignee.avatar.initials} color={assignee.avatar.color} size="sm" />
                        <span>{assignee.name}</span>
                      </div>
                    )}
                    <span className="flex items-center gap-1.5"><Calendar size={11} /> {formatDate(task.dueDate)}</span>
                    {daysLeft >= 0 ? <span className="text-emerald-600">{daysLeft}d left</span> : <span className="text-red-500 font-bold">{Math.abs(daysLeft)}d overdue</span>}
                    <span className="flex items-center gap-1 text-amber-600"><Star size={11} className="text-amber-500" /> {task.pointsReward} pts</span>
                  </div>
                </div>
                {isTeamLead && task.status !== 'completed' && (
                  <button onClick={() => handleMarkComplete(task)} className="btn-success text-xs py-1.5 px-3 flex items-center gap-1 shrink-0">
                    <Check size={13} /> Complete
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={showAddModal} onClose={() => { setShowAddModal(false); setForm(emptyForm); setFormErrors({}); }} title="Assign New Task" size="lg">
        <form onSubmit={handleAddTask} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Task Title *</label>
            <input className="input-field" placeholder="e.g. Build Dashboard API" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            {formErrors.title && <p className="text-red-500 text-xs mt-1">{formErrors.title}</p>}
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Description</label>
            <textarea className="input-field" rows={2} placeholder="Task details..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Assign To *</label>
              <select className="input-field text-sm" value={form.assignedTo} onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))}>
                <option value="">Select member...</option>
                {allowedEmployees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              {formErrors.assignedTo && <p className="text-red-500 text-xs mt-1">{formErrors.assignedTo}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Priority</label>
              <select className="input-field text-sm" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Due Date *</label>
              <input type="date" className="input-field text-sm" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
              {formErrors.dueDate && <p className="text-red-500 text-xs mt-1">{formErrors.dueDate}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Points Reward</label>
              <select className="input-field text-sm" value={form.pointsReward} onChange={e => setForm(f => ({ ...f, pointsReward: e.target.value }))}>
                <option value="10">10 pts (Low)</option>
                <option value="25">25 pts (Medium)</option>
                <option value="50">50 pts (High)</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => { setShowAddModal(false); setForm(emptyForm); setFormErrors({}); }}>Cancel</button>
            <button type="submit" className="btn-primary">Create Task</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function KudosSection({ state, dispatch, teamMembers, currentUser }) {
  const addToast = useToast();
  const [form, setForm] = useState({ toId: '', message: '', emoji: '🎉' });
  const [formErrors, setFormErrors] = useState({});

  const emojis = ['🎉', '🚀', '💡', '🔥', '👏', '🌟', '💪', '🏆'];
  const recipients = teamMembers.filter(e => e.id !== currentUser.id);
  const teamKudos = state.kudos.filter(k => teamMembers.some(m => m.id === k.toId)).slice(0, 10);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.toId) errs.toId = 'Select recipient';
    if (!form.message.trim()) errs.message = 'Write a message';
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    const recipient = state.employees.find(e => e.id === form.toId);
    dispatch({ type: 'SEND_KUDOS', payload: { fromId: currentUser.id, fromName: currentUser.name, toId: form.toId, toName: recipient.name, message: form.message, emoji: form.emoji } });
    addToast(`Kudos sent to ${recipient.name}! +15 pts`, 'success');
    setForm({ toId: '', message: '', emoji: '🎉' });
    setFormErrors({});
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Send Kudos 👏</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-655 dark:text-slate-400 mb-1">Recipient *</label>
            <select className="input-field text-sm" value={form.toId} onChange={e => setForm(f => ({ ...f, toId: e.target.value }))}>
              <option value="">Select team member...</option>
              {recipients.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            {formErrors.toId && <p className="text-red-500 text-xs mt-1">{formErrors.toId}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-655 dark:text-slate-400 mb-1">Reaction</label>
            <div className="flex gap-2">
              {emojis.map(em => (
                <button key={em} type="button" onClick={() => setForm(f => ({ ...f, emoji: em }))}
                  className={`text-xl p-1.5 rounded-lg transition-all ${form.emoji === em ? 'bg-indigo-100 dark:bg-indigo-900/40 scale-125' : 'hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
                  {em}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-655 dark:text-slate-400 mb-1">Message *</label>
            <textarea className="input-field text-sm" rows={2} placeholder="Share what they did great..." value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
            {formErrors.message && <p className="text-red-500 text-xs mt-1">{formErrors.message}</p>}
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2"><Heart size={15} /> Send Kudos (+15 pts)</button>
        </form>
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Recognition Feed</h3>
        {teamKudos.length === 0 ? <EmptyState icon={Heart} title="No kudos yet" message="Be the first to send kudos to your team!" /> : (
          <div className="space-y-3">
            {teamKudos.map(k => {
              const to = state.employees.find(e => e.id === k.toId);
              return (
                <div key={k.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <span className="text-2xl">{k.emoji}</span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {k.fromName} → {k.toName}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 italic font-sans font-medium">"{k.message}"</p>
                    <p className="text-xs text-slate-400 mt-1.5 font-bold">{formatDate(k.date)} · +15 pts</p>
                  </div>
                  {to && <Avatar initials={to.avatar.initials} color={to.avatar.color} size="sm" />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function TeamLeaderPortal({ state, dispatch, currentUser, onLogout }) {
  const [section, setSection] = useState('team');
  const vocab = state.vocabulary;

  const team = state.teams.find(t => t.leadId === currentUser.id);
  const teamMembers = useMemo(() =>
    team ? state.employees.filter(e => team.memberIds.includes(e.id) || e.id === currentUser.id) : [currentUser],
    [state.employees, team, currentUser]
  );
  const teamEmps = useMemo(() => team ? state.employees.filter(e => team.memberIds.includes(e.id)) : [], [state.employees, team]);

  const navItems = [
    { id: 'team', label: 'My Team', icon: Users },
    { id: 'tasks', label: 'Tasks', icon: CheckCircle },
    { id: 'performance', label: 'Performance', icon: TrendingUp },
    { id: 'vs', label: 'VS Compare', icon: Activity },
    { id: 'kudos', label: 'Kudos', icon: Heart },
    { id: 'comp', label: `Team ${vocab.salary || 'Salary'}`, icon: DollarSign },
    { id: 'seekAppraisal', label: `Seek My ${vocab.appraisal || 'Appraisal'}`, icon: Target },
    { id: 'monthReport', label: 'Month-End Report', icon: FileText },
    { id: 'groupchat', label: 'Group Chat', icon: MessageSquare },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  const SECTIONS = {
    team: 'My Team',
    tasks: 'Task Management',
    performance: 'Performance',
    vs: 'VS Compare',
    kudos: 'Kudos',
    comp: `Team ${vocab.salary || 'Salary'} Management`,
    seekAppraisal: `Seek Self-Initiated ${vocab.appraisal || 'Appraisal'}`,
    monthReport: 'Month-End Appraisal Reviews',
    groupchat: 'Aura Group Chat',
    leaderboard: 'Leaderboard'
  };

  const avgPerf = Math.round(teamEmps.reduce((s, e) => s + e.performance.score, 0) / (teamEmps.length || 1));
  const topPerformer = [...teamEmps].sort((a, b) => b.performance.score - a.performance.score)[0];
  const avgAttendance = Math.round(teamEmps.reduce((s, e) => s + e.performance.attendance, 0) / (teamEmps.length || 1));

  return (
    <div className="flex h-[calc(100vh-40px)]">
      <Sidebar
        navItems={navItems}
        activeSection={section}
        onNavigate={setSection}
        currentUser={currentUser}
        accentColor="green"
        chatUnread={state.chatUnread}
        onLogout={onLogout}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopHeader currentUser={currentUser} title={SECTIONS[section]} chatUnread={state.chatUnread} />
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950/20">
          {section === 'team' && <RecognitionsPodium state={state} />}

          {section === 'team' && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Team Members" value={teamEmps.length} icon={Users} color="green" />
                <StatCard label={`${vocab.performanceScore || 'Avg Performance'}`} value={`${avgPerf}%`} icon={TrendingUp} color="indigo" />
                <StatCard label="Top Performer" value={topPerformer?.name?.split(' ')[0] || '—'} icon={Trophy} color="amber" sub={topPerformer ? `${topPerformer.performance.score}%` : ''} />
                <StatCard label="Avg Attendance" value={`${avgAttendance}%`} icon={Calendar} color="blue" />
              </div>

              <ChartContainer title="Team Performance Overview">
                <BarChart data={teamEmps.map(e => ({ name: e.name.split(' ')[0], score: e.performance.score, points: e.gamification.points }))} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }} />
                  <Bar dataKey="score" name="Performance %" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>

              <div className="card overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">Team Members</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800/40">
                      <tr>
                        {['Employee', 'Status', 'Performance', 'Tasks', 'Points'].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {teamEmps.map(emp => (
                        <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/10 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <Avatar initials={emp.avatar.initials} color={emp.avatar.color} />
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white">{emp.name}</p>
                                <p className="text-xs text-slate-400">{emp.department}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3"><StatusBadge status={emp.status} /></td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-20"><ProgressBar value={emp.performance.score} color="green" /></div>
                              <span className="text-xs font-bold">{emp.performance.score}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs font-semibold text-slate-650 dark:text-slate-450">{emp.performance.tasksCompleted}/{emp.performance.tasksTotal}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{emp.gamification.points.toLocaleString()}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          {section === 'tasks' && <TaskManagement state={state} dispatch={dispatch} teamId={team?.id} allowedEmployees={teamEmps} isTeamLead={true} vocab={vocab} />}
          {section === 'performance' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {teamEmps.map(emp => {
                  const sparkData = emp.performance.monthlyScores.map((s, i) => ({ m: ['N', 'D', 'J', 'F', 'M', 'A'][i], s }));
                  return (
                    <div key={emp.id} className="card p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar initials={emp.avatar.initials} color={emp.avatar.color} />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900 dark:text-white">{emp.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <StatusBadge status={emp.status} />
                            <span className="text-xs text-slate-550 dark:text-slate-450">Streak: {emp.gamification.streak}d</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-black text-slate-900 dark:text-white">{emp.performance.score}%</p>
                          <p className="text-xs text-slate-500 font-semibold">{emp.performance.tasksCompleted}/{emp.performance.tasksTotal} tasks</p>
                        </div>
                      </div>
                      <ResponsiveContainer width="100%" height={60}>
                        <LineChart data={sparkData}>
                          <Line type="monotone" dataKey="s" stroke="#10b981" strokeWidth={2} dot={false} />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6, border: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }} formatter={(v) => [`${v}%`, 'Score']} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {section === 'vs' && <VSComparison employees={state.employees} allowedIds={teamEmps.map(e => e.id)} defaultAId={teamEmps[0]?.id} defaultBId={teamEmps[1]?.id} vocab={vocab} />}
          {section === 'kudos' && <KudosSection state={state} dispatch={dispatch} teamMembers={teamMembers} currentUser={currentUser} />}
          {section === 'comp' && <TeamLeadCompensation state={state} dispatch={dispatch} teamMembers={teamMembers} currentUser={currentUser} vocab={vocab} />}
          {section === 'seekAppraisal' && <SeekAppraisalSection state={state} dispatch={dispatch} currentUser={currentUser} vocab={vocab} />}
          {section === 'monthReport' && <MonthEndTLSection state={state} dispatch={dispatch} teamMembers={teamMembers} currentUser={currentUser} />}
          {section === 'groupchat' && <GroupChat state={state} dispatch={dispatch} currentUser={currentUser} />}
          {section === 'leaderboard' && <div className="card p-5"><Leaderboard employees={teamEmps} title={`${team?.name || 'Team'} Leaderboard`} vocab={vocab} /></div>}
        </main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// DIGITAL ID CARD
// ═══════════════════════════════════════════════════════════
function DigitalIDCard({ user, level, clockInMode }) {
  const [flipped, setFlipped] = useState(false);
  const [theme, setTheme] = useState('aurora'); // 'aurora' | 'cyberpunk' | 'amethyst' | 'slate'

  const themeClasses = {
    aurora: 'bg-gradient-to-br from-purple-600 via-indigo-600 to-emerald-600 shadow-purple-500/20 text-white',
    cyberpunk: 'bg-slate-950 border-2 border-orange-500 shadow-orange-500/10 text-orange-400',
    amethyst: 'bg-gradient-to-br from-violet-800 to-fuchsia-950 shadow-fuchsia-800/15 text-white',
    slate: 'bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-slate-950 text-slate-100'
  };

  const getOverlay = () => {
    if (theme === 'cyberpunk') return 'border-orange-500/20';
    return 'border-white/10';
  };

  return (
    <div className="card p-5 space-y-4 border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between h-full min-h-[300px]">
      <div className="flex justify-between items-center">
        <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Corporate Digital ID</h4>
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-850 p-0.5 rounded-lg">
          {['aurora', 'cyberpunk', 'amethyst', 'slate'].map(t => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`w-3 h-3 rounded-full border transition-all ${
                t === 'aurora' ? 'bg-gradient-to-r from-purple-500 to-indigo-500' :
                t === 'cyberpunk' ? 'bg-orange-500' :
                t === 'amethyst' ? 'bg-violet-750' :
                'bg-slate-900 border-slate-700'
              } ${theme === t ? 'scale-110 border-slate-900 dark:border-white' : 'border-transparent'}`}
              title={`Switch to ${t} theme`}
            />
          ))}
        </div>
      </div>

      {/* 3D Flip Card Container */}
      <div className="w-full h-56 perspective-1000 cursor-pointer" onClick={() => setFlipped(!flipped)}>
        <div className={`relative w-full h-full duration-500 transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
          
          {/* Card Front */}
          <div className={`absolute w-full h-full rounded-2xl p-5 backface-hidden flex flex-col justify-between ${themeClasses[theme]} border ${getOverlay()} shadow-xl`}>
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black tracking-widest uppercase opacity-75">AuraHR Corp</span>
                <p className="text-[8px] font-bold opacity-60">Verified Credentials</p>
              </div>
              <div className="px-2 py-0.5 bg-white/10 rounded-full border border-white/10 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[8px] font-black uppercase tracking-wider">{clockInMode || 'Active'}</span>
              </div>
            </div>

            {/* Profile body */}
            <div className="flex items-center gap-4 my-2">
              <div className="w-14 h-14 rounded-full border-2 border-white/25 flex items-center justify-center bg-white/10 text-xl font-bold font-mono">
                {user.avatar.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-black text-sm truncate leading-tight text-white">{user.name}</p>
                <p className="text-[10px] font-bold opacity-85 mt-0.5">{user.department}</p>
                <p className="text-[9px] font-semibold opacity-60 mt-0.5 truncate">{user.email}</p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-end border-t border-white/10 pt-2 opacity-80">
              <div>
                <span className="text-[7px] uppercase font-bold tracking-wider block">Employee ID</span>
                <span className="text-[10px] font-bold font-mono">AURA-{user.id.toUpperCase()}</span>
              </div>
              <div className="text-right">
                <span className="text-[7px] uppercase font-bold tracking-wider block">Level Rank</span>
                <span className="text-[10px] font-bold">{level.name}</span>
              </div>
            </div>
          </div>

          {/* Card Back */}
          <div className={`absolute w-full h-full rounded-2xl p-5 backface-hidden rotate-y-180 flex flex-col justify-between ${themeClasses[theme]} border ${getOverlay()} shadow-xl`}>
            {/* Header */}
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-black uppercase tracking-widest opacity-85">Skill Credentials</span>
              <span className="text-[9px] font-black font-mono">v2.5</span>
            </div>

            {/* Gamified stats */}
            <div className="space-y-2.5 my-2">
              <div>
                <span className="text-[8px] uppercase tracking-wide opacity-60 block">Core Endorsement Badges</span>
                <div className="flex gap-1.5 mt-1">
                  {user.gamification.badges.slice(0, 5).map(b => (
                    <span key={b} className="text-xl" title={b}>{b}</span>
                  ))}
                  {user.gamification.badges.length === 0 && <span className="text-[9px] italic opacity-50">No badges earned yet</span>}
                </div>
              </div>

              <div>
                <span className="text-[8px] uppercase tracking-wide opacity-60 block">Gamification Performance</span>
                <div className="flex justify-between text-xs font-bold mt-1">
                  <span>Score: {user.performance.score}%</span>
                  <span>Credits: {user.gamification.points} pts</span>
                </div>
              </div>
            </div>

            {/* Simulated Barcode */}
            <div className="space-y-1 text-center">
              <div className="bg-white/85 p-1 rounded flex justify-between items-center h-7 px-4">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-slate-900 h-full"
                    style={{ width: `${i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2}px` }}
                  />
                ))}
              </div>
              <span className="text-[8px] font-mono opacity-50 select-none">SCAN FOR DOOR ACCESS</span>
            </div>
          </div>

        </div>
      </div>
      
      <p className="text-[9px] text-slate-400 text-center font-bold uppercase tracking-wider">
        Click card to flip and view credentials
      </p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// WELLNESS SPACE (AURA SPACE)
// ═══════════════════════════════════════════════════════════
function WellnessSpace({ state, dispatch, currentUser }) {
  const addToast = useToast();
  const todayStr = new Date().toISOString().split('T')[0];

  // Mood State
  const myTodayMood = useMemo(() => {
    return state.moodLogs?.find(log => log.userId === currentUser.id && log.date === todayStr);
  }, [state.moodLogs, currentUser, todayStr]);

  const [notes, setNotes] = useState('');
  
  const handleMoodCheckIn = (mood) => {
    dispatch({
      type: 'CHECK_IN_MOOD',
      payload: { userId: currentUser.id, mood, notes }
    });
    addToast(`Daily mood checked in: ${mood}! +5 points awarded!`, 'success');
  };

  // Hydration State
  const [glasses, setGlasses] = useState(0);
  const [hydrationClaimed, setHydrationClaimed] = useState(false);

  const handleAddGlass = () => {
    if (glasses < 12) {
      const newGlasses = glasses + 1;
      setGlasses(newGlasses);
      if (newGlasses === 8 && !hydrationClaimed) {
        dispatch({
          type: 'ADD_MICRO_POINTS',
          payload: { userId: currentUser.id, points: 10, reason: 'Daily Hydration Target Achieved' }
        });
        setHydrationClaimed(true);
        addToast('Daily hydration target reached (8 glasses)! +10 points awarded!', 'success');
      }
    }
  };

  // Pomodoro State
  const [timerTime, setTimerTime] = useState(1500); // 25 minutes
  const [timerActive, setTimerActive] = useState(false);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setTimerTime(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setTimerActive(false);
            setPomodoroCount(c => c + 1);
            dispatch({
              type: 'ADD_MICRO_POINTS',
              payload: { userId: currentUser.id, points: 10, reason: 'Pomodoro Focus Block Completed' }
            });
            addToast('Focus block completed successfully! +10 points awarded!', 'success');
            return 1500;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive, currentUser, dispatch, addToast]);

  const toggleTimer = () => setTimerActive(a => !a);
  const resetTimer = () => {
    setTimerActive(false);
    setTimerTime(1500);
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Clock In State
  const myTodayClockIn = useMemo(() => {
    return state.attendanceChecks?.find(check => check.userId === currentUser.id && check.date === todayStr);
  }, [state.attendanceChecks, currentUser, todayStr]);

  const [workMode, setWorkMode] = useState('Remote');

  const handleClockIn = () => {
    dispatch({
      type: 'CLOCK_IN',
      payload: { userId: currentUser.id, mode: workMode }
    });
    addToast(`Clocked in successfully as ${workMode}! Attendance status updated.`, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Upper Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Attendance Check-in Widget */}
        <div className="card p-6 flex flex-col justify-between border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
              <Clock size={18} className="text-emerald-500" />
              Corporate Attendance Check-In
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              Log your active work status for today to notify HR and teammates. Selecting your mode helps optimize hybrid operations.
            </p>
          </div>

          <div className="space-y-4">
            {myTodayClockIn ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/35 rounded-2xl flex items-center gap-3.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">Active Duty Confirmed</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-450 font-semibold mt-0.5">
                    Clocked in at {myTodayClockIn.time} via {myTodayClockIn.mode} mode
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex gap-2">
                  {['Remote', 'On-Site', 'Hybrid'].map(mode => (
                    <button
                      key={mode}
                      onClick={() => setWorkMode(mode)}
                      className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-all ${
                        workMode === mode
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow shadow-emerald-600/20'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-355 hover:bg-slate-50 dark:hover:bg-slate-750'
                      }`}
                    >
                      {mode === 'Remote' ? '🏠 ' : mode === 'On-Site' ? '🏢 ' : '✈️ '}
                      {mode}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleClockIn}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
                >
                  <CheckCircle size={14} /> Confirm Daily Clock-In
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Daily Mood Check-In Widget */}
        <div className="card p-6 flex flex-col justify-between border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
              <Heart size={18} className="text-pink-500" />
              Workplace Mood Sentiment Tracker
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              How are you feeling today? Share your mood anonymized to help HR maintain team health and prevent stress.
            </p>
          </div>

          <div className="space-y-3">
            {myTodayMood ? (
              <div className="p-4 bg-pink-500/10 border border-pink-500/35 rounded-2xl flex items-center gap-3">
                <span className="text-3xl select-none">{myTodayMood.mood.split(' ')[0]}</span>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">Sentiment Registered</p>
                  <p className="text-xs text-pink-600 dark:text-pink-450 font-semibold mt-0.5">
                    Logged as "{myTodayMood.mood}" • Thank you for checking in! (+5 pts)
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="flex justify-between gap-1.5">
                  {[
                    { val: '😄 Great', emoji: '😄' },
                    { val: '🙂 Good', emoji: '🙂' },
                    { val: '😐 Okay', emoji: '😐' },
                    { val: '😔 Stressed', emoji: '😔' },
                    { val: '😴 Tired', emoji: '😴' }
                  ].map(item => (
                    <button
                      key={item.val}
                      onClick={() => handleMoodCheckIn(item.val)}
                      className="flex-1 flex flex-col items-center p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:border-pink-500 hover:bg-pink-500/5 transition-all text-2xl"
                      title={item.val}
                    >
                      <span className="select-none">{item.emoji}</span>
                      <span className="text-[9px] font-bold text-slate-400 mt-1">{item.val.split(' ')[1]}</span>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Notes for HR (Anonymized feedback)..."
                  className="input-field text-xs bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-750"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Lower Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Pomodoro Focus Timer Widget */}
        <div className="card p-6 flex flex-col items-center justify-between text-center border-slate-200 dark:border-slate-800">
          <div className="w-full text-left">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
              <Zap size={18} className="text-purple-500 animate-pulse" />
              Aura Focus Pomodoro Timer
            </h3>
            <p className="text-xs text-slate-555 dark:text-slate-400 leading-relaxed">
              Boost performance with deep focus intervals. Complete a 25-minute block to earn gamification points.
            </p>
          </div>

          <div className="my-6 relative flex items-center justify-center">
            <svg className="w-32 h-32" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="#f1f5f9" strokeWidth="6" fill="transparent" className="dark:stroke-slate-800" />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="#a855f7"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray="283"
                strokeDashoffset={283 - (283 * timerTime) / 1500}
                className="transition-all duration-1000"
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-wider">{formatTimer(timerTime)}</span>
              <span className="text-[9px] uppercase font-black text-slate-450 mt-0.5 tracking-widest">{timerActive ? 'Focusing' : 'Paused'}</span>
            </div>
          </div>

          <div className="w-full space-y-3">
            <div className="flex gap-2 justify-center">
              <button
                onClick={toggleTimer}
                className={`px-6 py-2 rounded-xl text-xs font-bold transition-all shadow ${
                  timerActive
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-purple-600 hover:bg-purple-500 text-white'
                }`}
              >
                {timerActive ? 'Pause Interval' : 'Start Focus'}
              </button>
              <button
                onClick={resetTimer}
                className="px-6 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold"
              >
                Reset
              </button>
            </div>
            <p className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">
              {pomodoroCount > 0 ? `🔥 Completed today: ${pomodoroCount} blocks (+${pomodoroCount * 10} pts)` : 'Complete 1 block to earn +10 points'}
            </p>
          </div>
        </div>

        {/* Hydration Tracker Widget */}
        <div className="card p-6 flex flex-col items-center justify-between text-center border-slate-200 dark:border-slate-800">
          <div className="w-full text-left">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-2">
              <ShoppingBag size={18} className="text-sky-500" />
              Daily Hydration Sync
            </h3>
            <p className="text-xs text-slate-555 dark:text-slate-405 leading-relaxed">
              Keep hydrated at your desk. Drinking 8 glasses of water daily keeps you fit and earns you gamification credits.
            </p>
          </div>

          <div className="my-6 flex flex-col items-center gap-2">
            <div className="flex items-end gap-1.5 h-20 px-4 bg-sky-50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/30 rounded-2xl w-32 relative overflow-hidden">
              <div
                className="bg-sky-500/30 dark:bg-sky-500/40 w-full transition-all duration-500 ease-out absolute bottom-0 left-0"
                style={{ height: `${Math.min(100, (glasses / 8) * 100)}%` }}
              />
              <span className="text-5xl select-none z-10 w-full mb-3 text-center">💧</span>
            </div>
            <p className="text-lg font-black text-slate-900 dark:text-white mt-1">{glasses} / 8 Glasses</p>
          </div>

          <div className="w-full space-y-3">
            <div className="flex gap-2">
              <button
                onClick={handleAddGlass}
                className="flex-1 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold shadow shadow-sky-600/20"
              >
                + Drink Glass
              </button>
              <button
                disabled={glasses === 0}
                onClick={() => setGlasses(g => Math.max(0, g - 1))}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 rounded-xl text-xs font-bold disabled:opacity-50"
              >
                - Remove
              </button>
            </div>
            <p className="text-[10px] text-slate-400 font-semibold">
              {hydrationClaimed ? '🌟 Daily goal reached! +10 points added!' : 'Reach 8 glasses to claim +10 points'}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// EMPLOYEE PORTAL
// ═══════════════════════════════════════════════════════════
function EmployeePortal({ state, dispatch, currentUser, onLogout }) {
  const [section, setSection] = useState('dashboard');
  const addToast = useToast();
  const vocab = state.vocabulary;

  const user = useMemo(() => state.employees.find(e => e.id === currentUser.id) || currentUser, [state.employees, currentUser]);
  const level = getLevel(user.gamification.points);
  const myTasks = useMemo(() => state.tasks.filter(t => t.assignedTo === user.id), [state.tasks, user.id]);
  const colleagues = useMemo(() => state.employees.filter(e => e.id !== user.id && e.role !== 'admin'), [state.employees, user.id]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'wellness', label: 'Aura Space (Wellness)', icon: Heart },
    { id: 'tasks', label: 'My Tasks', icon: CheckCircle },
    { id: 'gamification', label: 'Gamification', icon: Trophy },
    { id: 'rewards', label: 'Rewards Store', icon: ShoppingBag },
    { id: 'vs', label: 'VS Compare', icon: Activity },
    { id: 'aiCareer', label: 'AI appraisal Insights', icon: Sparkles },
    { id: 'seekAppraisal', label: `Seek ${vocab.appraisal || 'Appraisal'}`, icon: Target },
    { id: 'groupchat', label: 'Group Chat', icon: MessageSquare },
    { id: 'activity', label: 'Activity Feed', icon: List },
    { id: 'announcements', label: 'Announcements', icon: Bell },
  ];

  const SECTIONS = {
    dashboard: 'Dashboard',
    wellness: 'Aura Wellness Space',
    tasks: 'My Tasks',
    gamification: 'Gamification & Level Progress',
    rewards: 'Rewards Voucher Store',
    vs: 'VS Compare',
    aiCareer: 'AI Career appraisal Insights',
    seekAppraisal: `Seek Self-Initiated ${vocab.appraisal || 'Appraisal'}`,
    groupchat: 'Aura Group Chat',
    activity: 'Activity Logs Feed',
    announcements: 'Announcements'
  };

  const handleCompleteTask = (task) => {
    if (task.status === 'completed') return;
    dispatch({ type: 'UPDATE_TASK_STATUS', payload: { taskId: task.id, status: 'completed', awardPoints: true } });
    addToast(`🎉 Task completed! +${task.pointsReward} points earned!`, 'success');
  };

  // Find daily clock-in status for ID card display
  const todayStr = new Date().toISOString().split('T')[0];
  const myTodayClockIn = useMemo(() => {
    return state.attendanceChecks?.find(check => check.userId === user.id && check.date === todayStr);
  }, [state.attendanceChecks, user.id, todayStr]);

  return (
    <div className="flex h-[calc(100vh-40px)]">
      <Sidebar
        navItems={navItems}
        activeSection={section}
        onNavigate={setSection}
        currentUser={user}
        accentColor="purple"
        chatUnread={state.chatUnread}
        onLogout={onLogout}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopHeader currentUser={user} title={SECTIONS[section]} chatUnread={state.chatUnread} />
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950/20">
          {section === 'dashboard' && <RecognitionsPodium state={state} />}

          {section === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              {/* Split Dashboard Header (Profile Card & Digital ID Card) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Card */}
                <div className="card p-6 lg:col-span-2 flex flex-col justify-between">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                    <Avatar initials={user.avatar.initials} color={user.avatar.color} size="xl" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">{user.name}</h2>
                        <LevelBadge points={user.gamification.points} />
                      </div>
                      <p className="text-slate-550 dark:text-slate-400 mt-1 font-semibold">{user.department} • {user.email}</p>
                      <div className="flex items-center gap-4 mt-3 flex-wrap font-bold">
                        <StatusBadge status={user.status} />
                        <span className="flex items-center gap-1.5 text-orange-500 text-sm">
                          <Flame size={16} /> {user.gamification.streak} day streak
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Joined {formatDate(user.joinDate)}</span>
                      </div>
                    </div>
                    <PerformanceRing score={user.performance.score} size={120} />
                  </div>
                  
                  {/* Skill Badge Endorsement Panel */}
                  <div className="border-t border-slate-100 dark:border-slate-800 mt-6 pt-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5">Endorsed Technical Skills</span>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map(skill => (
                        <span
                          key={skill}
                          onClick={() => {
                            dispatch({ type: 'ENDORSE_SKILL', payload: { employeeId: user.id, skillName: skill } });
                            addToast(`You endorsed your skill: ${skill}! (+10 pts)`, 'success');
                          }}
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-105 dark:bg-indigo-950/45 dark:hover:bg-indigo-900/60 border border-indigo-100/50 dark:border-indigo-900/35 rounded-lg text-xs font-bold text-indigo-600 dark:text-indigo-300 transition-all cursor-pointer flex items-center gap-1 group"
                          title="Self-endorse this skill to log focus"
                        >
                          {skill}
                          <ThumbsUp size={11} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Digital ID Flip Card */}
                <div className="lg:col-span-1">
                  <DigitalIDCard user={user} level={level} clockInMode={myTodayClockIn?.mode} />
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Tasks Completed" value={`${user.performance.tasksCompleted}/${user.performance.tasksTotal}`} icon={CheckCircle} color="green" />
                <StatCard label="Attendance Score" value={`${user.performance.attendance}%`} icon={Calendar} color="blue" />
                <StatCard label="Dynamic Salary Rate" value={`₹${user.salary.toLocaleString()}`} icon={DollarSign} color="indigo" sub="Monthly Payrate" />
                <StatCard label={`Total ${vocab.points || 'Points'}`} value={user.gamification.points.toLocaleString()} icon={Star} color="amber" />
              </div>

              <ChartContainer title="My Performance Trend (Last 6 Months)" height={200}>
                <LineChart data={user.performance.monthlyScores.map((s, i) => ({ month: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'][i], score: s }))} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis domain={[50, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }} formatter={(v) => [`${v}%`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 4, fill: '#8b5cf6' }} />
                </LineChart>
              </ChartContainer>
            </div>
          )}

          {section === 'wellness' && <WellnessSpace state={state} dispatch={dispatch} currentUser={user} />}

          {section === 'tasks' && (
            <div className="space-y-4 animate-fade-in">
              {myTasks.length === 0 ? (
                <EmptyState icon={CheckCircle} title="No tasks assigned" message="Your team leader hasn't assigned any tasks yet." />
              ) : myTasks.map(task => {
                const daysLeft = getDaysLeft(task.dueDate);
                const isOverdue = task.status !== 'completed' && daysLeft < 0;
                const isDone = task.status === 'completed';
                return (
                  <div key={task.id} className={`card p-5 ${isOverdue ? 'border-red-200 dark:border-red-800/50 bg-red-50/30 dark:bg-red-900/10' : ''} ${isDone ? 'opacity-70' : ''}`}>
                    <div className="flex items-start gap-4">
                      <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isDone ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300 dark:border-slate-600'}`}>
                        {isDone && <Check size={11} className="text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${PRIORITY_CONFIG[task.priority]?.cls}`}>{PRIORITY_CONFIG[task.priority]?.label} Priority</span>
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${STATUS_CONFIG[task.status]?.cls}`}>{STATUS_CONFIG[task.status]?.label}</span>
                        </div>
                        <p className={`font-bold text-slate-900 dark:text-white text-base ${isDone ? 'line-through' : ''}`}>{task.title}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{task.description}</p>
                        <div className="flex items-center gap-3 mt-3 text-xs text-slate-555 dark:text-slate-455 font-bold">
                          <span className="flex items-center gap-1.5"><Calendar size={11} /> Due: {formatDate(task.dueDate)}</span>
                          {!isDone && (daysLeft >= 0 ? <span className="text-emerald-600 font-medium">{daysLeft} days left</span> : <span className="text-red-500 font-bold">{Math.abs(daysLeft)}d overdue!</span>)}
                          <span className="flex items-center gap-1.5 text-amber-600"><Star size={11} /> +{task.pointsReward} pts</span>
                        </div>
                      </div>
                      {!isDone && (
                        <button onClick={() => handleCompleteTask(task)} className="btn-success text-xs py-1.5 px-3 flex items-center gap-1 shrink-0">
                          <CheckCircle size={13} /> Mark Done
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {section === 'gamification' && (
            <div className="space-y-6 animate-fade-in">
              <div className="card p-6">
                <div className="flex items-center gap-6 flex-wrap">
                  <PerformanceRing score={clamp((user.gamification.points / (level.next === Infinity ? 10000 : level.next)) * 100)} size={100} />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h2 className="text-2xl font-black text-slate-900 dark:text-white">{user.gamification.points.toLocaleString()} {vocab.points || 'Points'}</h2>
                      <LevelBadge points={user.gamification.points} />
                    </div>
                    {level.next !== Infinity && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 font-bold uppercase tracking-wide">{level.next - user.gamification.points} points to next level ({getLevel(level.next).name})</p>
                    )}
                    <ProgressBar value={user.gamification.points - level.prev} max={level.next === Infinity ? 5000 : level.next - level.prev} color="purple" />
                    <div className="flex items-center gap-4 mt-4 font-bold text-xs">
                      <span className="flex items-center gap-1.5 text-orange-500"><Flame size={16} /> {user.gamification.streak} day streak</span>
                      <span className="text-slate-500">Rank #{user.gamification.rank}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 uppercase tracking-wider">Badge Collection</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {BADGE_DEFS.map(badge => {
                    const earned = user.gamification.badges.includes(badge.id);
                    return (
                      <div key={badge.id} className={`flex flex-col items-center p-4 rounded-2xl border text-center transition-all ${earned ? 'border-amber-300 bg-amber-500/[0.03] dark:bg-amber-900/10' : 'border-slate-200 dark:border-slate-800 opacity-40 grayscale'}`}>
                        <span className="text-4xl mb-2">{badge.id}</span>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{badge.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-450 mt-1 leading-snug font-medium">{badge.desc}</p>
                        {earned && <span className="mt-2 text-[10px] text-amber-600 dark:text-amber-400 font-extrabold uppercase">Earned!</span>}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Company Leaderboard</h3>
                <Leaderboard employees={state.employees} currentUserId={user.id} vocab={vocab} />
              </div>
            </div>
          )}

          {section === 'rewards' && <VoucherStore state={state} dispatch={dispatch} currentUser={user} vocab={vocab} />}

          {section === 'vs' && (
            <VSComparison
              employees={state.employees}
              allowedIds={state.employees.filter(e => e.role !== 'admin').map(e => e.id)}
              defaultAId={user.id}
              defaultBId={colleagues[0]?.id}
              lockedAId={user.id}
              vocab={vocab}
            />
          )}

          {section === 'aiCareer' && <EmployeeAICertificate state={state} currentUser={user} vocab={vocab} />}

          {section === 'groupchat' && <GroupChat state={state} dispatch={dispatch} currentUser={user} />}

          {section === 'activity' && (
            <div className="space-y-3 animate-fade-in">
              {[...user.recentActivity].sort((a, b) => new Date(b.date) - new Date(a.date)).map((act, i) => (
                <div key={act.id || i} className="card p-4 flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center shrink-0">
                    {act.action.includes('Completed') ? <CheckCircle size={16} className="text-emerald-600" /> :
                      act.action.includes('Kudos') ? <Heart size={16} className="text-pink-500" /> :
                      act.action.includes('Voucher') ? <Gift size={16} className="text-indigo-600" /> :
                      act.action.includes('Badge') ? <Award size={16} className="text-amber-500" /> :
                      act.action.includes('Streak') ? <Flame size={16} className="text-orange-500" /> :
                      <Activity size={16} className="text-purple-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{act.action}</p>
                    <p className="text-xs text-slate-400 mt-1 font-semibold">{formatDate(act.date)}</p>
                  </div>
                  {act.points !== 0 && (
                    <span className={`text-xs font-black shrink-0 ${act.points > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {act.points > 0 ? `+${act.points}` : act.points} pts
                    </span>
                  )}
                </div>
              ))}
              {user.recentActivity.length === 0 && <EmptyState icon={Activity} title="No activity yet" message="Complete tasks and earn badges to see your activity here." />}
            </div>
          )}

          {section === 'announcements' && <Announcements state={state} dispatch={dispatch} isAdmin={false} currentUser={user} />}
        </main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN APP COMPONENT
// ═══════════════════════════════════════════════════════════
function App() {
  const [state, dispatch] = useReducer(hrReducer, undefined, createInitialData);
  const [currentUser, setCurrentUser] = useState(null); // Managed secure session
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  // Dynamic Group Chat background simulator - DISABLED as requested
  useEffect(() => {
    // Automatic simulated background messages stopped!
  }, []);

  const handleLogin = (userObj) => {
    setCurrentUser(userObj);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <ToastProvider>
      <div className={darkMode ? 'dark font-sans text-slate-800 dark:text-slate-100' : 'font-sans text-slate-800 dark:text-slate-100'}>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          
          {/* Header Theme Switcher - only show if authenticated */}
          {currentUser && (
            <div className="bg-indigo-900 dark:bg-slate-950 text-white px-6 py-2 flex items-center justify-between z-30 relative border-b border-indigo-950 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Session Securely Authenticated</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setDarkMode(d => !d)}
                  className="p-1.5 hover:bg-white/10 rounded-xl transition-colors text-slate-300 hover:text-white"
                  title="Toggle dark mode"
                >
                  {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                </button>
              </div>
            </div>
          )}

          {/* Secure Login portal when not authenticated */}
          {!currentUser ? (
            <SecureLoginPortal state={state} onLogin={handleLogin} />
          ) : (
            <>
              {/* Authenticated Role Portals */}
              {currentUser.role === 'admin' && <AdminPortal state={state} dispatch={dispatch} currentUser={currentUser} onLogout={handleLogout} />}
              {currentUser.role === 'teamlead' && <TeamLeaderPortal state={state} dispatch={dispatch} currentUser={currentUser} onLogout={handleLogout} />}
              {currentUser.role === 'employee' && <EmployeePortal state={state} dispatch={dispatch} currentUser={currentUser} onLogout={handleLogout} />}
            </>
          )}

        </div>
      </div>
    </ToastProvider>
  );
}

export default App;
