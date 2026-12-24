import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/forms/PasswordInput'
import { FormField } from '@/components/forms/FormField'
import { Checkbox } from '@/components/ui/checkbox'
import { registerSchema, type RegisterFormValues } from '@/schemas/auth'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'

export function RegisterPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', mobile: '', password: '', confirmPassword: '', agreeToTerms: false },
  })

  async function onSubmit() {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 700))
    setSubmitting(false)
    toast.success('Account created successfully! Let’s set up your profile.')
    navigate(ROUTES.onboarding)
  }

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <h1 className="text-page-title">Create your account</h1>
        <p className="text-body">Start your GATE, TNPSC AE & TRB preparation journey today.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Full name" htmlFor="fullName" required error={errors.fullName?.message}>
          <Input id="fullName" placeholder="Arun Kumar" invalid={!!errors.fullName} {...register('fullName')} />
        </FormField>

        <FormField label="Email address" htmlFor="email" required error={errors.email?.message}>
          <Input id="email" type="email" placeholder="you@example.com" invalid={!!errors.email} {...register('email')} />
        </FormField>

        <FormField label="Mobile number" htmlFor="mobile" required error={errors.mobile?.message}>
          <Input id="mobile" placeholder="9876543210" invalid={!!errors.mobile} {...register('mobile')} />
        </FormField>

        <div className="form-row" data-cols="2">
          <FormField label="Password" htmlFor="password" required error={errors.password?.message}>
            <PasswordInput id="password" invalid={!!errors.password} {...register('password')} />
          </FormField>
          <FormField label="Confirm password" htmlFor="confirmPassword" required error={errors.confirmPassword?.message}>
            <PasswordInput id="confirmPassword" invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
          </FormField>
        </div>

        <label className="checkbox-row">
          <Checkbox onCheckedChange={(checked) => setValue('agreeToTerms', checked === true, { shouldValidate: true })} />
          <span className="text-body">I agree to the Terms of Service and Privacy Policy</span>
        </label>
        {errors.agreeToTerms && <p className="form-error">{errors.agreeToTerms.message}</p>}

        <Button type="submit" fullWidth loading={submitting}>
          Create account
        </Button>
      </form>

      <p className="auth-footer-text">
        Already have an account?{' '}
        <Link to={ROUTES.login} className="text-link">
          Log in
        </Link>
      </p>
    </div>
  )
}
