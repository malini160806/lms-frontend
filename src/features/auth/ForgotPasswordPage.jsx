import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'react-toastify'
import { ArrowLeft, Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { BrandLogo } from '@/components/common/BrandLogo'
import { forgotPasswordSchema } from '@/schemas/authSchemas'
import { forgotPasswordRequest } from '@/services/mock/authService'

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) })

  async function onSubmit(values) {
    setSubmitting(true)
    try {
      await forgotPasswordRequest(values)
      setSent(true)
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
        <Link to="/login" className="row row-gap-sm text-secondary">
          <ArrowLeft size={16} strokeWidth={1.75} /> Back to sign in
        </Link>

        {sent ? (
          <div className="stack stack-md text-center">
            <Mail size={32} strokeWidth={1.75} className="text-secondary" />
            <h2 className="heading-md">Check your email</h2>
            <p className="text-secondary">
              If an account exists for {getValues('email')}, a reset link has been sent.
            </p>
            <Button fullWidth onClick={() => navigate(`/reset-password?email=${encodeURIComponent(getValues('email'))}`)}>
              Continue to reset (demo)
            </Button>
          </div>
        ) : (
          <form className="stack stack-md" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div>
              <h2 className="heading-md">Forgot password</h2>
              <p className="text-secondary">We'll send a reset link to your email.</p>
            </div>
            <FormField label="Email" htmlFor="email" error={errors.email?.message}>
              <Input id="email" type="email" placeholder="you@example.com" hasError={!!errors.email} {...register('email')} />
            </FormField>
            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Sending…' : 'Send reset link'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
