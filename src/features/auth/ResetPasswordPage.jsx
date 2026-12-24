import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'react-toastify'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { BrandLogo } from '@/components/common/BrandLogo'
import { resetPasswordSchema } from '@/schemas/authSchemas'
import { resetPasswordRequest } from '@/services/mock/authService'

export default function ResetPasswordPage() {
  const [submitting, setSubmitting] = useState(false)
  const [params] = useSearchParams()
  const email = params.get('email') ?? ''
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) })

  async function onSubmit(values) {
    setSubmitting(true)
    try {
      await resetPasswordRequest({ email, ...values })
      toast.success('Password reset. Please sign in with your new password.')
      navigate('/login')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-laptop">
      <div className="form-container card stack stack-lg auth-standalone-card">
        <BrandLogo />
        <div>
          <h2 className="heading-md">Set a new password</h2>
          <p className="text-secondary">Resetting password for {email || 'your account'}.</p>
        </div>
        <form className="stack stack-md" onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormField label="New password" htmlFor="newPassword" error={errors.newPassword?.message}>
            <PasswordInput id="newPassword" placeholder="At least 8 characters" hasError={!!errors.newPassword} {...register('newPassword')} />
          </FormField>
          <FormField label="Confirm new password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
            <PasswordInput id="confirmPassword" placeholder="Re-enter new password" hasError={!!errors.confirmPassword} {...register('confirmPassword')} />
          </FormField>
          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Saving…' : 'Reset password'}
          </Button>
        </form>
      </div>
    </div>
  )
}
