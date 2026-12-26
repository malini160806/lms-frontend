import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, hasCompletedProfile, hasHydrated, user } = useAuthStore()
  const location = useLocation()

  // Wait for the persisted session to load before deciding to redirect -
  // otherwise a hard page refresh briefly reads the pre-hydration (logged
  // out) default state and incorrectly bounces an already-logged-in user.
  if (!hasHydrated) {
    return null
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />
  }
  if (user.role === 'STUDENT' && !hasCompletedProfile && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}

// Looser guard for the onboarding route itself: only requires an authenticated
// session, so it never fights with ProtectedRoute's own onboarding redirect.
export function RequireAuth() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const hasHydrated = useAuthStore((s) => s.hasHydrated)
  if (!hasHydrated) {
    return null
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}
