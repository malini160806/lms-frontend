import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'

export function VerifyEmailPage() {
  const navigate = useNavigate()
  const [verifying, setVerifying] = useState(false)

  async function handleVerify() {
    setVerifying(true)
    await new Promise((r) => setTimeout(r, 900))
    setVerifying(false)
    toast.success('Email verified successfully!')
    navigate(ROUTES.onboarding)
  }

  return (
    <div className="auth-card">
      <div className="empty-state">
        <div className="empty-state-icon-wrap">
          <MailCheck className="empty-state-icon" />
        </div>
        <p className="empty-state-title">Verify your email</p>
        <p className="empty-state-description">
          We&apos;ve sent a verification link to your email address. For this demo, click below to simulate verification.
        </p>
        <Button onClick={handleVerify} loading={verifying}>
          Simulate email verification
        </Button>
      </div>
    </div>
  )
}
