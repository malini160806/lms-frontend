import { Outlet } from 'react-router-dom'

// Auth / onboarding pages render their own full-page chrome (mobile hero + sheet,
// laptop split card), so this layout is a thin passthrough kept for route structure.
export default function AuthLayout() {
  return <Outlet />
}
