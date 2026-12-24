import { NavLink } from 'react-router-dom'
import { Home, BookOpen, FileText, MessageCircle, User } from 'lucide-react'
import { cn } from '@/utils/cn'

const ITEMS = [
  { to: '/app/home', label: 'Home', icon: Home },
  { to: '/app/syllabus', label: 'Study', icon: BookOpen },
  { to: '/app/tests', label: 'Tests', icon: FileText },
  { to: '/app/chat', label: 'Chat', icon: MessageCircle },
  { to: '/app/profile', label: 'Profile', icon: User },
]

export function BottomNav() {
  return (
    <nav className="bottom-nav mobile-only">
      {ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => cn('bottom-nav__item', isActive && 'is-active')}>
          <Icon size={22} strokeWidth={1.75} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
