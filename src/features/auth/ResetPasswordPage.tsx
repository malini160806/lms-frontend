import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PasswordInput } from '@/components/forms/PasswordInput'
import { FormField } from '@/components/forms/FormField'
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/schemas/auth'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  async function onSubmit() {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 700))
    setSubmitting(false)
    toast.success('Password reset successfully. Please log in with your new password.')
    navigate(ROUTES.login)
  }

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <div className="empty-state-icon-wrap">
          <CheckCircle2 className="empty-state-icon" />
        </div>
        <h1 className="text-page-title">Set a new password</h1>
        <p className="text-body">Choose a strong password you haven&apos;t used before.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="New password" htmlFor="password" required error={errors.password?.message}>
          <PasswordInput id="password" invalid={!!errors.password} {...register('password')} />
        </FormField>
        <FormField label="Confirm new password" htmlFor="confirmPassword" required error={errors.confirmPassword?.message}>
          <PasswordInput id="confirmPassword" invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
        </FormField>
        <Button type="submit" fullWidth loading={submitting}>
          Reset password
        </Button>
      </form>
    </div>
  )
}
