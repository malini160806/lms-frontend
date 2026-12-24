import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { ChevronsLeft, ChevronsRight, GraduationCap } from 'lucide-react'
import type { NavGroup } from '@/constants/navigation'
import { useUIStore } from '@/stores/useUIStore'

export function AppSidebar({
  groups,
  portalLabel,
  footer,
}: {
  groups: NavGroup[]
  portalLabel: string
  footer?: ReactNode
}) {
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed)
  const mobileDrawerOpen = useUIStore((s) => s.mobileDrawerOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const closeMobileDrawer = useUIStore((s) => s.closeMobileDrawer)

  return (
    <>
      {mobileDrawerOpen && <div className="sidebar-backdrop" onClick={closeMobileDrawer} aria-hidden="true" />}
      <aside className="app-sidebar" data-collapsed={sidebarCollapsed ? 'true' : 'false'} data-mobile-open={mobileDrawerOpen ? 'true' : 'false'}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-logo">
            <GraduationCap className="ui-button-icon" />
          </div>
          <div className="sidebar-brand-text">
            <strong>C³ One Platform</strong>
            <span>{portalLabel}</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {groups.map((group) => (
            <div className="sidebar-nav-group" key={group.label}>
              <p className="sidebar-nav-group-label">{group.label}</p>
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} onClick={closeMobileDrawer} className="sidebar-nav-link">
                  <item.icon className="sidebar-nav-link-icon" />
                  <span className="sidebar-nav-link-text">{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          {footer}
          <button
            type="button"
            className="sidebar-collapse-toggle hide-mobile"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronsRight className="ui-button-icon" /> : <ChevronsLeft className="ui-button-icon" />}
          </button>
        </div>
      </aside>
    </>
  )
}
