import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { User, GraduationCap, IdCard, Check, UserCog } from 'lucide-react'
import { PersonalStep } from './steps/PersonalStep'
import { EducationStep } from './steps/EducationStep'
import { StatusStep } from './steps/StatusStep'
import { useOnboardingStore } from '@/store/onboardingStore'
import { useAuthStore } from '@/store/authStore'
import { BrandLogo } from '@/components/common/BrandLogo'
import { cn } from '@/utils/cn'
import { ROLE_HOME_ROUTE } from '@/constants/roles'

const STEPS = [
  { key: 'personal', label: 'Personal', icon: User },
  { key: 'education', label: 'Education', icon: GraduationCap },
  { key: 'status', label: 'Status & ID', icon: IdCard },
]

const STEP_SUBTITLES = [
  'Step 1 of 3 · Personal details',
  'Step 2 of 3 · Education background',
  'Step 3 of 3 · Status & ID',
]

export default function OnboardingPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const { step, personal, education, status, setStep, savePersonal, saveEducation, saveStatus, reset } =
    useOnboardingStore()
  const completeProfile = useAuthStore((s) => s.completeProfile)
  const user = useAuthStore((s) => s.user)

  const progress = Math.round(((step + 1) / STEPS.length) * 100)
  const isLastStep = step === STEPS.length - 1

  function goNext(stepIndex, data, save) {
    save(data)
    setStep(stepIndex + 1)
  }

  async function finish(statusData) {
    saveStatus(statusData)
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 500))
    completeProfile({ personal, education, status: statusData })
    reset()
    toast.success('Profile completed!')
    navigate(ROLE_HOME_ROUTE[user?.role] ?? '/app/home')
    setSubmitting(false)
  }

  function renderStep(formId) {
    if (step === 0) return <PersonalStep formId={formId} defaultValues={personal} onNext={(data) => goNext(0, data, savePersonal)} />
    if (step === 1) return <EducationStep formId={formId} defaultValues={education} onNext={(data) => goNext(1, data, saveEducation)} />
    return <StatusStep formId={formId} defaultValues={status} onSubmit={finish} />
  }

  return (
    <>
      {/* ---------- MOBILE ---------- */}
      <div className="onboarding-mobile mobile-only">
        <header className="onboarding-mobile__hero">
          <div className="row-between">
            <div className="row row-gap-md">
              <div className="onboarding-mobile__icon">
                <UserCog size={24} strokeWidth={1.75} />
              </div>
              <div>
                <h1 className="heading-sm">Complete your profile</h1>
                <p className="onboarding-mobile__subtitle">{STEP_SUBTITLES[step]}</p>
              </div>
            </div>
            <span className="onboarding-mobile__pct">{progress}%</span>
          </div>

          <nav aria-label="Profile steps" className="onboarding-steps">
            {STEPS.map((s, i) => {
              const Icon = s.icon
              return (
                <button
                  key={s.key}
                  type="button"
                  className={cn('onboarding-step', i === step && 'is-active', i < step && 'is-done')}
                  onClick={() => i < step && setStep(i)}
                >
                  <span className="onboarding-step__bar" />
                  <span className="onboarding-step__meta">
                    {i < step ? <Check size={14} strokeWidth={2.25} /> : <Icon size={14} strokeWidth={1.75} />}
                    <span className="onboarding-step__label">{s.label}</span>
                  </span>
                </button>
              )
            })}
          </nav>
        </header>

        <main className="onboarding-mobile__sheet">{renderStep('onboarding-form-mobile')}</main>

        <footer className="onboarding-mobile__footer">
          <button type="button" className="btn btn-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
            Previous
          </button>
          <button type="submit" form="onboarding-form-mobile" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Finishing…' : isLastStep ? 'Finish setup' : 'Save and continue'}
          </button>
        </footer>
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="onboarding-laptop laptop-only">
        <div className="onboarding-laptop__shell">
          <header className="onboarding-laptop__header">
            <BrandLogo withText={false} />
            <div className="onboarding-laptop__header-text">
              <p className="brand-name">C&sup3; One</p>
              <p className="onboarding-mobile__subtitle">Student Onboarding</p>
            </div>
            <span className="onboarding-mobile__pct onboarding-laptop__step-pill">Step {step + 1} of 3</span>
          </header>

          <main className="onboarding-laptop__main">
            <div className="onboarding-laptop__intro">
              <h1 className="heading-xl">Complete your profile</h1>
              <p className="text-secondary">
                Tell us a bit about yourself to personalize your GATE Civil &amp; SSC JE batch experience.
              </p>
            </div>

            <div className="onboarding-laptop__steps">
              {STEPS.map((s, i) => {
                const Icon = s.icon
                return (
                  <button
                    key={s.key}
                    type="button"
                    className={cn('onboarding-laptop__step-card', i === step && 'is-active')}
                    onClick={() => i < step && setStep(i)}
                  >
                    <span className="onboarding-laptop__step-icon">
                      {i < step ? <Check size={18} strokeWidth={2.25} /> : <Icon size={18} strokeWidth={1.75} />}
                    </span>
                    <span>
                      <span className="text-caption">Step {i + 1}</span>
                      <span className="onboarding-laptop__step-label">{s.label}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            <section className="onboarding-laptop__form-card">
              {renderStep('onboarding-form-laptop')}
              <div className="onboarding-laptop__actions">
                <button type="button" className="btn btn-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
                  Previous
                </button>
                <button type="submit" form="onboarding-form-laptop" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Finishing…' : isLastStep ? 'Finish setup' : 'Save and continue'}
                </button>
              </div>
            </section>
          </main>
        </div>
      </div>
    </>
  )
}
