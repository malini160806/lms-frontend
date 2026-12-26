import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'react-toastify'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { BrandLogo } from '@/components/common/BrandLogo'
import { AuthIllustration, AuthIllustrationLarge } from '@/assets/illustrations/AuthIllustration'
import { loginSchema, signupSchema } from '@/schemas/authSchemas'
import { loginRequest, signupRequest } from '@/services/mock/authService'
import { useAuthStore } from '@/store/authStore'
import { demoAccounts } from '@/data/mock/users'
import { ROLES, ROLE_HOME_ROUTE } from '@/constants/roles'

const MODES = [
  { value: 'signin', label: 'Sign in' },
  { value: 'signup', label: 'Sign up' },
]

function useAuthFormInstance(schema) {
  return useForm({ resolver: zodResolver(schema) })
}

export default function AuthPage() {
  const [mode, setMode] = useState('signin')
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [submitting, setSubmitting] = useState(false)

  const schema = mode === 'signin' ? loginSchema : signupSchema
  // Mobile and laptop render independent (CSS-toggled, both-mounted) trees of the
  // same form, so each needs its own react-hook-form instance - sharing one
  // instance across two simultaneously-mounted <form> DOM trees means the second
  // tree's registration silently overwrites the first's field refs, and whichever
  // tree isn't "currently registered" submits stale/empty values.
  const mobileForm = useAuthFormInstance(schema)
  const laptopForm = useAuthFormInstance(schema)

  function switchMode(next) {
    setMode(next)
    mobileForm.reset()
    laptopForm.reset()
  }

  function onDemoAccount(account) {
    setMode('signin')
    mobileForm.setValue('email', account.email)
    mobileForm.setValue('password', account.password)
    laptopForm.setValue('email', account.email)
    laptopForm.setValue('password', account.password)
  }

  async function onSubmit(values) {
    setSubmitting(true)
    try {
      const user =
        mode === 'signin' ? await loginRequest(values) : await signupRequest(values)
      login(user)
      toast.success(mode === 'signin' ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Account created!')
      if (user.role === ROLES.STUDENT && !user.profileCompletedAt) {
        navigate('/onboarding')
      } else {
        navigate(ROLE_HOME_ROUTE[user.role] ?? '/app/home')
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  function renderForm(form, idPrefix) {
    const { register, handleSubmit, formState: { errors } } = form
    return (
      <form className="stack stack-md" onSubmit={handleSubmit(onSubmit)} noValidate>
        <SegmentedControl options={MODES} value={mode} onChange={switchMode} />

        {mode === 'signup' && (
          <FormField label="Full name" htmlFor={`${idPrefix}-name`} error={errors.name?.message}>
            <Input id={`${idPrefix}-name`} placeholder="Your full name" hasError={!!errors.name} {...register('name')} />
          </FormField>
        )}

        <FormField label="Email" htmlFor={`${idPrefix}-email`} error={errors.email?.message}>
          <Input
            id={`${idPrefix}-email`}
            type="email"
            placeholder="you@example.com"
            hasError={!!errors.email}
            {...register('email')}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor={`${idPrefix}-password`}
          error={errors.password?.message}
          labelExtra={
            mode === 'signin' && (
              <Link to="/forgot-password" className="field__label-link">
                Forgot password?
              </Link>
            )
          }
        >
          <PasswordInput
            id={`${idPrefix}-password`}
            placeholder="Enter your password"
            hasError={!!errors.password}
            {...register('password')}
          />
        </FormField>

        {mode === 'signup' && (
          <FormField
            label="Confirm password"
            htmlFor={`${idPrefix}-confirmPassword`}
            error={errors.confirmPassword?.message}
          >
            <PasswordInput
              id={`${idPrefix}-confirmPassword`}
              placeholder="Re-enter your password"
              hasError={!!errors.confirmPassword}
              {...register('confirmPassword')}
            />
          </FormField>
        )}

        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </Button>
      </form>
    )
  }

  return (
    <>
      {/* ---------- MOBILE ---------- */}
      <div className="auth-mobile mobile-only">
        <div className="auth-mobile__hero">
          <div className="auth-mobile__brand">
            <BrandLogo />
          </div>
          <div className="auth-mobile__illustration">
            <AuthIllustration className="auth-illustration" />
          </div>
          <h1 className="heading-lg">Learn civil engineering the smart way</h1>
        </div>
        <div className="auth-mobile__sheet stack stack-lg">
          {renderForm(mobileForm, 'mobile')}
          <p className="text-secondary text-center">
            Need help? Contact <span className="auth-footer-email">support@c3one.in</span>
          </p>
          {import.meta.env.DEV && <DemoAccountsRow onSelect={onDemoAccount} />}
        </div>
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="auth-laptop laptop-only">
        <div className="auth-laptop__card">
          <div className="auth-laptop__visual">
            <BrandLogo />
            <div className="auth-laptop__visual-copy stack stack-lg">
              <AuthIllustrationLarge className="auth-illustration auth-illustration--lg" />
              <h1 className="heading-xl text-center">Learn civil engineering the smart way</h1>
              <p className="text-secondary text-center auth-laptop__visual-text">
                Structured syllabus, topic-wise practice, timed mock tests, and batch
                discussions built for GATE Civil &amp; SSC JE.
              </p>
            </div>
            <div className="auth-laptop__visual-footer row-between">
              <span>Course &gt; Batch &gt; Syllabus</span>
              <span>3-month cohort batches</span>
            </div>
          </div>
          <div className="auth-laptop__form">
            <div className="auth-laptop__form-inner stack stack-lg">
              <div>
                <h2 className="heading-md">Welcome back</h2>
                <p className="text-secondary">Sign in to continue your study streak and batch tests.</p>
              </div>
              {renderForm(laptopForm, 'laptop')}
              <p className="text-secondary text-center auth-laptop__footer">
                Need help? Contact <span className="auth-footer-email">support@c3one.in</span>
              </p>
              {import.meta.env.DEV && <DemoAccountsRow onSelect={onDemoAccount} />}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function DemoAccountsRow({ onSelect }) {
  return (
    <div className="auth-demo-row">
      <span className="text-caption">Demo accounts</span>
      <div className="row row-gap-sm row-wrap">
        {demoAccounts.map((account) => (
          <button key={account.id} type="button" className="chip" onClick={() => onSelect(account)}>
            {account.role.charAt(0) + account.role.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
    </div>
  )
}
