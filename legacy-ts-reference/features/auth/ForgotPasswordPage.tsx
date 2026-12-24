import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Mail, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/forms/FormField'
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/schemas/auth'
import { ROUTES } from '@/constants/routes'

export function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } })

  async function onSubmit() {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 700))
    setSubmitting(false)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="auth-card">
        <div className="empty-state">
          <div className="empty-state-icon-wrap">
            <MailCheck className="empty-state-icon" />
          </div>
          <p className="empty-state-title">Check your email</p>
          <p className="empty-state-description">
            We&apos;ve sent password reset instructions to <strong>{getValues('email')}</strong>.
          </p>
          <Link to={ROUTES.resetPassword}>
            <Button variant="secondary">Continue to reset password</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <h1 className="text-page-title">Forgot password?</h1>
        <p className="text-body">Enter your registered email and we&apos;ll send you reset instructions.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Email address" htmlFor="email" required error={errors.email?.message}>
          <div className="input-with-icon">
            <span className="input-with-icon-glyph">
              <Mail className="ui-button-icon" />
            </span>
            <Input id="email" type="email" placeholder="you@example.com" invalid={!!errors.email} {...register('email')} />
          </div>
        </FormField>
        <Button type="submit" fullWidth loading={submitting}>
          Send reset instructions
        </Button>
      </form>

      <p className="auth-footer-text">
        Remembered your password?{' '}
        <Link to={ROUTES.login} className="text-link">
          Back to login
        </Link>
      </p>
    </div>
  )
}
