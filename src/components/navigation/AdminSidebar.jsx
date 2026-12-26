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
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { BrandLogo } from '@/components/common/BrandLogo'
import { useUiStore } from '@/store/uiStore'
import { useAuthStore } from '@/store/authStore'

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

export function AdminSidebar({ onNavigate }) {
  const isCollapsed = useUiStore((s) => s.isAdminSidebarCollapsed)
  const toggleCollapsed = useUiStore((s) => s.toggleAdminSidebarCollapsed)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <BrandLogo withText={!isCollapsed} />
      </div>
      <nav className="admin-sidebar__nav">
        {ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => cn('admin-sidebar__link', isActive && 'is-active')}
          >
            <Icon size={18} strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__footer">
        <button type="button" className="btn btn-ghost btn-full" onClick={logout} aria-label="Log out">
          <LogOut size={16} strokeWidth={1.75} /> <span>{user?.name ? `Log out (${user.name.split(' ')[0]})` : 'Log out'}</span>
        </button>
        <button
          type="button"
          className="admin-sidebar__collapse-btn"
          onClick={toggleCollapsed}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <PanelLeftOpen size={16} strokeWidth={1.75} /> : <PanelLeftClose size={16} strokeWidth={1.75} />}
          <span>Collapse</span>
        </button>
      </div>
    </aside>
  )
}
