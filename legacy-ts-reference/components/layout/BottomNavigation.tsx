import { NavLink } from 'react-router-dom'
import type { NavItem } from '@/constants/navigation'

export function BottomNavigation({ items }: { items: NavItem[] }) {
  return (
    <nav className="bottom-nav" aria-label="Bottom navigation">
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} className="bottom-nav-item">
          <item.icon className="bottom-nav-item-icon" />
          <span className="bottom-nav-item-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
