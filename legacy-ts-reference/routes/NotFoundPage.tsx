import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'

export function NotFoundPage() {
  return (
    <div className="page-container">
      <div className="empty-state">
        <div className="empty-state-icon-wrap">
          <Compass className="empty-state-icon" />
        </div>
        <p className="text-page-title">404 - Page not found</p>
        <p className="empty-state-description">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
        <Link to={ROUTES.login}>
          <Button>Go to homepage</Button>
        </Link>
      </div>
    </div>
  )
}
