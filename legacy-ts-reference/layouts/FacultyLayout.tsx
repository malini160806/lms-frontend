import { PortalLayout } from './PortalLayout'
import { FACULTY_BOTTOM_NAV, FACULTY_NAV } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'

export function FacultyLayout() {
  return (
    <PortalLayout
      portal="faculty"
      portalLabel="Faculty Portal"
      navGroups={FACULTY_NAV}
      bottomNavItems={FACULTY_BOTTOM_NAV}
      profileRoute={ROUTES.faculty.profile}
      notificationsRoute={ROUTES.faculty.dashboard}
      settingsRoute={ROUTES.faculty.profile}
    />
  )
}
