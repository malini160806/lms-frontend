import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  BookOpen,
  Bookmark,
  ClipboardList,
  FileQuestion,
  Flag,
  GraduationCap,
  Home,
  LayoutDashboard,
  LineChart,
  MessageSquare,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  UserCog,
  Bell,
  MessageCircle,
  Megaphone,
  Library,
  ListChecks,
  FolderKanban,
  Layers,
} from 'lucide-react'
import { ROUTES } from './routes'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
}
export interface NavGroup {
  label: string
  items: NavItem[]
}

export const STUDENT_NAV: NavGroup[] = [
  {
    label: 'Learning',
    items: [
      { label: 'Dashboard', to: ROUTES.student.dashboard, icon: Home },
      { label: 'My Courses', to: ROUTES.student.courses, icon: BookOpen },
      { label: 'Bookmarks', to: ROUTES.student.bookmarks, icon: Bookmark },
      { label: 'Progress', to: ROUTES.student.progress, icon: LineChart },
    ],
  },
  {
    label: 'Practice & Tests',
    items: [
      { label: 'Practice Questions', to: ROUTES.student.practice, icon: FileQuestion },
      { label: 'Tests', to: ROUTES.student.tests, icon: ClipboardList },
      { label: 'Daily Challenge', to: ROUTES.student.dailyChallenge, icon: Sparkles },
      { label: 'Leaderboard', to: ROUTES.student.leaderboard, icon: Trophy },
    ],
  },
  {
    label: 'Community',
    items: [
      { label: 'Batch Chat', to: ROUTES.student.chat, icon: MessageSquare },
      { label: 'Notifications', to: ROUTES.student.notifications, icon: Bell },
      { label: 'Feedback', to: ROUTES.student.feedback, icon: Flag },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Profile', to: ROUTES.student.profile, icon: UserCog },
      { label: 'Settings', to: ROUTES.student.settings, icon: Settings },
    ],
  },
]

export const ADMIN_NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: ROUTES.admin.dashboard, icon: LayoutDashboard },
      { label: 'Analytics', to: ROUTES.admin.analytics, icon: BarChart3 },
    ],
  },
  {
    label: 'People',
    items: [
      { label: 'Users & Roles', to: ROUTES.admin.users, icon: Users },
      { label: 'Batches & Enrollment', to: ROUTES.admin.batches, icon: Layers },
    ],
  },
  {
    label: 'Academics',
    items: [
      { label: 'Courses', to: ROUTES.admin.courses, icon: GraduationCap },
      { label: 'Syllabus', to: ROUTES.admin.syllabus, icon: FolderKanban },
      { label: 'Study Content', to: ROUTES.admin.content, icon: Library },
      { label: 'Question Bank', to: ROUTES.admin.questions, icon: FileQuestion },
      { label: 'Review Queue', to: ROUTES.admin.reviews, icon: ShieldCheck },
    ],
  },
  {
    label: 'Assessments',
    items: [
      { label: 'Tests', to: ROUTES.admin.tests, icon: ClipboardList },
      { label: 'Daily Challenges', to: ROUTES.admin.challenges, icon: Sparkles },
      { label: 'Results', to: ROUTES.admin.results, icon: ListChecks },
    ],
  },
  {
    label: 'Support',
    items: [
      { label: 'Feedback Inbox', to: ROUTES.admin.feedback, icon: Flag },
      { label: 'Chat Moderation', to: ROUTES.admin.chatModeration, icon: MessageCircle },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Settings', to: ROUTES.admin.settings, icon: Settings },
      { label: 'Audit Logs', to: ROUTES.admin.auditLogs, icon: ShieldCheck },
    ],
  },
]

export const FACULTY_NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', to: ROUTES.faculty.dashboard, icon: LayoutDashboard }],
  },
  {
    label: 'Teaching',
    items: [
      { label: 'My Courses', to: ROUTES.faculty.courses, icon: GraduationCap },
      { label: 'My Batches', to: ROUTES.faculty.batches, icon: Layers },
      { label: 'Content Editor', to: ROUTES.faculty.content, icon: Library },
      { label: 'Question Bank', to: ROUTES.faculty.questions, icon: FileQuestion },
      { label: 'Review & Approve', to: ROUTES.faculty.reviews, icon: ShieldCheck },
      { label: 'Tests', to: ROUTES.faculty.tests, icon: ClipboardList },
    ],
  },
  {
    label: 'Students',
    items: [
      { label: 'Student Performance', to: ROUTES.faculty.students, icon: BarChart3 },
      { label: 'Feedback', to: ROUTES.faculty.feedback, icon: Flag },
      { label: 'Batch Chat', to: ROUTES.faculty.chat, icon: Megaphone },
    ],
  },
  {
    label: 'Account',
    items: [{ label: 'Profile', to: ROUTES.faculty.profile, icon: UserCog }],
  },
]

export const STUDENT_BOTTOM_NAV: NavItem[] = [
  { label: 'Home', to: ROUTES.student.dashboard, icon: Home },
  { label: 'Courses', to: ROUTES.student.courses, icon: BookOpen },
  { label: 'Practice', to: ROUTES.student.practice, icon: FileQuestion },
  { label: 'Tests', to: ROUTES.student.tests, icon: ClipboardList },
  { label: 'Profile', to: ROUTES.student.profile, icon: UserCog },
]

export const ADMIN_BOTTOM_NAV: NavItem[] = [
  { label: 'Dashboard', to: ROUTES.admin.dashboard, icon: LayoutDashboard },
  { label: 'Users', to: ROUTES.admin.users, icon: Users },
  { label: 'Courses', to: ROUTES.admin.courses, icon: GraduationCap },
  { label: 'Tests', to: ROUTES.admin.tests, icon: ClipboardList },
  { label: 'Settings', to: ROUTES.admin.settings, icon: Settings },
]

export const FACULTY_BOTTOM_NAV: NavItem[] = [
  { label: 'Dashboard', to: ROUTES.faculty.dashboard, icon: LayoutDashboard },
  { label: 'Courses', to: ROUTES.faculty.courses, icon: GraduationCap },
  { label: 'Questions', to: ROUTES.faculty.questions, icon: FileQuestion },
  { label: 'Tests', to: ROUTES.faculty.tests, icon: ClipboardList },
  { label: 'Profile', to: ROUTES.faculty.profile, icon: UserCog },
]
