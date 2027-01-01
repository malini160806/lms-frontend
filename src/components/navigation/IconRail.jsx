import { NavLink } from 'react-router-dom'
import { Compass, Home, BookOpen, FileText, Zap, Video, MessageCircle, User, Bookmark, Bell } from 'lucide-react'
import { cn } from '@/utils/cn'

const PRIMARY_ITEMS = [
  { to: '/app/home', label: 'Home', icon: Home },
  { to: '/app/syllabus', label: 'Study', icon: BookOpen },
  { to: '/app/tests', label: 'Tests', icon: FileText },
  { to: '/app/daily-challenge', label: 'Daily', icon: Zap },
  { to: '/app/lectures', label: 'Lectures', icon: Video },
  { to: '/app/chat', label: 'Chat', icon: MessageCircle },
  { to: '/app/profile', label: 'Profile', icon: User },
]

const SHORTCUT_ITEMS = [
  { to: '/app/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
]

export function IconRail() {
  return (
    <aside className="icon-rail laptop-only">
      <div className="icon-rail__logo">
        <Compass size={20} strokeWidth={1.75} />
      </div>
      {PRIMARY_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          title={label}
          aria-label={label}
          className={({ isActive }) => cn('icon-rail__link', isActive && 'is-active')}
        >
          <Icon size={20} strokeWidth={1.75} />
        </NavLink>
      ))}
      <div className="icon-rail__spacer" />
      {SHORTCUT_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          title={label}
          aria-label={label}
          className={({ isActive }) => cn('icon-rail__link', isActive && 'is-active')}
        >
          <Icon size={20} strokeWidth={1.75} />
        </NavLink>
      ))}
    </aside>
  )
}
