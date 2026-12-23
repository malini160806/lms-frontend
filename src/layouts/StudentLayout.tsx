import { PortalLayout } from './PortalLayout'
import { STUDENT_BOTTOM_NAV, STUDENT_NAV } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'

export function StudentLayout() {
  return (
    <PortalLayout
      portal="student"
      portalLabel="Student Portal"
      navGroups={STUDENT_NAV}
      bottomNavItems={STUDENT_BOTTOM_NAV}
      profileRoute={ROUTES.student.profile}
      notificationsRoute={ROUTES.student.notifications}
      settingsRoute={ROUTES.student.settings}
    />
  )
}
