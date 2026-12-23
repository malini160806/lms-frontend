import { Outlet, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { AppHeader } from '@/components/layout/AppHeader'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import type { NavGroup, NavItem } from '@/constants/navigation'
import { useUIStore } from '@/stores/useUIStore'
import { useAdminSettingsStore } from '@/stores/useAdminSettingsStore'
import { useThemeSync } from '@/hooks/useThemeSync'
import { useHydrateStores } from '@/hooks/useHydrateStores'
import { buildBreadcrumbs } from '@/utils/breadcrumbs'

export function PortalLayout({
  portal,
  portalLabel,
  navGroups,
  bottomNavItems,
  profileRoute,
  notificationsRoute,
  settingsRoute,
  sidebarFooter,
}: {
  portal: 'student' | 'admin' | 'faculty'
  portalLabel: string
  navGroups: NavGroup[]
  bottomNavItems: NavItem[]
  profileRoute: string
  notificationsRoute: string
  settingsRoute: string
  sidebarFooter?: ReactNode
}) {
  useThemeSync()
  useHydrateStores()
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed)
  const maintenanceMode = useAdminSettingsStore((s) => s.settings.maintenanceMode)
  const location = useLocation()
  const breadcrumbs = buildBreadcrumbs(location.pathname, portal)

  return (
    <div className="app-shell" data-portal={portal}>
      <AppSidebar groups={navGroups} portalLabel={portalLabel} footer={sidebarFooter} />
      <div className="app-main" data-sidebar-collapsed={sidebarCollapsed ? 'true' : 'false'}>
        <AppHeader
          breadcrumbs={breadcrumbs}
          profileRoute={profileRoute}
          notificationsRoute={notificationsRoute}
          settingsRoute={settingsRoute}
        />
        {portal === 'student' && maintenanceMode && (
          <div className="maintenance-banner">
            <TriangleAlert className="maintenance-banner-icon" />
            The platform is currently under scheduled maintenance. Some features may be temporarily unavailable.
          </div>
        )}
        <main>
          <Outlet />
        </main>
        <BottomNavigation items={bottomNavItems} />
      </div>
    </div>
  )
}
