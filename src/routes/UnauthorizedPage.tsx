import { useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/useAuthStore'
import { ROUTES } from '@/constants/routes'

export function UnauthorizedPage() {
  const navigate = useNavigate()
  const logout = useAuthStore((s) => s.logout)

  return (
    <div className="page-container">
      <div className="empty-state">
        <div className="error-state-icon-wrap">
          <ShieldAlert className="empty-state-icon" />
        </div>
        <p className="text-page-title">Access denied</p>
        <p className="empty-state-description">You don&apos;t have permission to view this page with your current account role.</p>
        <Button
          onClick={() => {
            logout()
            navigate(ROUTES.login)
          }}
        >
          Switch account
        </Button>
      </div>
    </div>
  )
}
