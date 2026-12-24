import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Layers,
  ListTree,
  FileText,
  HelpCircle,
  CheckSquare,
  ClipboardList,
  Zap,
  BarChart3,
  MessageSquareWarning,
  MessagesSquare,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { BrandLogo } from '@/components/common/BrandLogo'

const ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/batches', label: 'Batches', icon: Layers },
  { to: '/admin/syllabus', label: 'Syllabus', icon: ListTree },
  { to: '/admin/content', label: 'Content', icon: FileText },
  { to: '/admin/questions', label: 'Questions', icon: HelpCircle },
  { to: '/admin/review', label: 'Review', icon: CheckSquare },
  { to: '/admin/tests', label: 'Tests', icon: ClipboardList },
  { to: '/admin/daily-challenge', label: 'Daily Challenge', icon: Zap },
  { to: '/admin/results', label: 'Results', icon: BarChart3 },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquareWarning },
  { to: '/admin/chat', label: 'Chat', icon: MessagesSquare },
]

export function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <BrandLogo />
      </div>
      <nav className="admin-sidebar__nav">
        {ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => cn('admin-sidebar__link', isActive && 'is-active')}>
            <Icon size={18} strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
