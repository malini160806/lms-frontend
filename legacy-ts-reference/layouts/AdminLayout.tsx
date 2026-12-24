import { PortalLayout } from './PortalLayout'
import { ADMIN_BOTTOM_NAV, ADMIN_NAV } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'

export function AdminLayout() {
  return (
    <PortalLayout
      portal="admin"
      portalLabel="Admin Portal"
      navGroups={ADMIN_NAV}
      bottomNavItems={ADMIN_BOTTOM_NAV}
      profileRoute={ROUTES.admin.settings}
      notificationsRoute={ROUTES.admin.dashboard}
      settingsRoute={ROUTES.admin.settings}
    />
  )
}
