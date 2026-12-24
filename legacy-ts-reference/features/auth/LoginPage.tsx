import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { GraduationCap, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/forms/PasswordInput'
import { FormField } from '@/components/forms/FormField'
import { Checkbox } from '@/components/ui/checkbox'
import { loginSchema, type LoginFormValues } from '@/schemas/auth'
import { useAuthStore } from '@/stores/useAuthStore'
import { DEMO_ACCOUNTS } from '@/constants/demoAccounts'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'
import type { Role } from '@/types'

function roleHome(role: Role) {
  if (role === 'student') return ROUTES.student.dashboard
  if (role === 'faculty') return ROUTES.faculty.dashboard
  return ROUTES.admin.dashboard
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((s) => s.login)
  const isAuthenticating = useAuthStore((s) => s.isAuthenticating)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  async function onSubmit(values: LoginFormValues) {
    setFormError(null)
    const result = await login(values.email, values.password)
    if (result.success && result.role) {
      toast.success('Welcome back! Logged in successfully.')
      const from = (location.state as { from?: string } | null)?.from
      navigate(from ?? roleHome(result.role))
    } else {
      setFormError('Invalid email or password. Please try one of the demo accounts below.')
    }
  }

  async function handleDemoLogin(email: string, password: string) {
    setFormError(null)
    const result = await login(email, password)
    if (result.success && result.role) {
      toast.success('Logged in with demo account')
      navigate(roleHome(result.role))
    }
  }

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <div className="auth-brand-row hide-desktop">
          <div className="sidebar-brand-logo">
            <GraduationCap className="ui-button-icon" />
          </div>
          <strong className="text-section-title">C³ One Platform</strong>
        </div>
        <h1 className="text-page-title">Welcome back</h1>
        <p className="text-body">Log in to continue your GATE, TNPSC AE & TRB preparation.</p>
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

        <FormField label="Password" htmlFor="password" required error={errors.password?.message}>
          <PasswordInput id="password" placeholder="Enter your password" invalid={!!errors.password} {...register('password')} />
        </FormField>

        <div className="auth-form-options">
          <label className="checkbox-row">
            <Checkbox onCheckedChange={(checked) => setValue('rememberMe', checked === true)} />
            <span className="text-body">Remember me</span>
          </label>
          <Link to={ROUTES.forgotPassword} className="text-link">
            Forgot password?
          </Link>
        </div>

        {formError && (
          <p className="form-error" role="alert">
            {formError}
          </p>
        )}

        <Button type="submit" fullWidth loading={isAuthenticating}>
          Log in
        </Button>
      </form>

      <div className="auth-divider">Or try a demo account</div>

      <div className="demo-account-list">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.role}
            type="button"
            className="demo-account-button"
            onClick={() => handleDemoLogin(account.email, account.password)}
          >
            <span>
              <span className="demo-account-name">{account.label} Account</span>
              <span className="demo-account-desc">{account.description}</span>
            </span>
          </button>
        ))}
      </div>

      <p className="auth-footer-text">
        Don&apos;t have an account?{' '}
        <Link to={ROUTES.register} className="text-link">
          Create one
        </Link>
      </p>
    </div>
  )
}
