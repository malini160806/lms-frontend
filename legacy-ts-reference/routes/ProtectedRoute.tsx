import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '@/types'
import { useAuthStore } from '@/stores/useAuthStore'
import { ROUTES } from '@/constants/routes'

export function ProtectedRoute({ allowedRoles }: { allowedRoles: Role[] }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const currentUser = useAuthStore((s) => s.currentUser)
  const location = useLocation()

  if (!isAuthenticated || !currentUser) {
    return <Navigate to={ROUTES.login} state={{ from: location.pathname }} replace />
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to={ROUTES.unauthorized} replace />
  }

  return <Outlet />
}
