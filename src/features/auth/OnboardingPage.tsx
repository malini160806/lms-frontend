import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/forms/FormField'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { onboardingSchema, type OnboardingFormValues } from '@/schemas/auth'
import { DEGREES, EXAM_YEARS, TARGET_EXAMS } from '@/constants/options'
import { courses } from '@/data'
import { useAuthStore } from '@/stores/useAuthStore'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'

const STEPS = ['Personal Details', 'Academic Info', 'Choose Your Exam & Course']

export function OnboardingPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const updateCurrentUser = useAuthStore((s) => s.updateCurrentUser)
  const [step, setStep] = useState(0)
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? '')
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      fullName: currentUser?.name ?? '',
      email: currentUser?.email ?? '',
      mobile: '',
      collegeName: '',
      degree: DEGREES[0],
      department: 'Civil Engineering',
      graduationYear: 2026,
      targetExam: TARGET_EXAMS[0],
      targetExamYear: 2026,
    },
  })

  async function goNext() {
    const fieldsByStep: (keyof OnboardingFormValues)[][] = [
      ['fullName', 'email', 'mobile'],
      ['collegeName', 'degree', 'department', 'graduationYear'],
      ['targetExam', 'targetExamYear'],
    ]
    const valid = await trigger(fieldsByStep[step])
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  async function onSubmit(values: OnboardingFormValues) {
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 700))
    setSubmitting(false)
    if (currentUser) {
      updateCurrentUser({ name: values.fullName, mobile: values.mobile })
      toast.success('Profile setup complete! Welcome aboard.')
      navigate(ROUTES.student.dashboard)
    } else {
      toast.success('Profile setup complete! Please log in to continue.')
      navigate(ROUTES.login)
    }
  }

  const targetExam = watch('targetExam')

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <h1 className="text-page-title">Complete your profile</h1>
        <p className="text-body">Just a few details to personalize your preparation experience.</p>
      </div>

      <div className="builder-step-list">
        {STEPS.map((label, idx) => (
          <span key={label} className="builder-step-item" data-active={idx === step ? 'true' : undefined} data-complete={idx < step ? 'true' : undefined}>
            {idx < step ? <Check className="ui-dropdown-item-icon" /> : null}
            {label}
          </span>
        ))}
      </div>

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {step === 0 && (
          <>
            <FormField label="Full name" htmlFor="fullName" required error={errors.fullName?.message}>
              <Input id="fullName" invalid={!!errors.fullName} {...register('fullName')} />
            </FormField>
            <FormField label="Email address" htmlFor="email" required error={errors.email?.message}>
              <Input id="email" type="email" disabled invalid={!!errors.email} {...register('email')} />
            </FormField>
            <FormField label="Mobile number" htmlFor="mobile" required error={errors.mobile?.message}>
              <Input id="mobile" placeholder="9876543210" invalid={!!errors.mobile} {...register('mobile')} />
            </FormField>
          </>
        )}

        {step === 1 && (
          <>
            <FormField label="College name" htmlFor="collegeName" required error={errors.collegeName?.message}>
              <Input id="collegeName" invalid={!!errors.collegeName} {...register('collegeName')} />
            </FormField>
            <div className="form-row" data-cols="2">
              <FormField label="Degree" required>
                <Select defaultValue={DEGREES[0]} onValueChange={(v) => setValue('degree', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEGREES.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Graduation year" htmlFor="graduationYear" error={errors.graduationYear?.message}>
                <Input id="graduationYear" type="number" {...register('graduationYear')} />
              </FormField>
            </div>
            <FormField label="Department" htmlFor="department" error={errors.department?.message}>
              <Input id="department" {...register('department')} />
            </FormField>
          </>
        )}

        {step === 2 && (
          <>
            <div className="form-row" data-cols="2">
              <FormField label="Target examination" required>
                <Select defaultValue={TARGET_EXAMS[0]} onValueChange={(v) => setValue('targetExam', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TARGET_EXAMS.map((exam) => (
                      <SelectItem key={exam} value={exam}>
                        {exam}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Target year" required>
                <Select defaultValue="2026" onValueChange={(v) => setValue('targetExamYear', Number(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXAM_YEARS.map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <FormField label="Choose a course to get started">
              <div className="form-section">
                {courses
                  .filter((c) => c.examCategory === targetExam || targetExam === 'GATE')
                  .map((course) => (
                    <button
                      type="button"
                      key={course.id}
                      className="demo-account-button"
                      data-active={selectedCourseId === course.id ? 'true' : undefined}
                      onClick={() => setSelectedCourseId(course.id)}
                    >
                      <span>
                        <span className="demo-account-name">{course.title}</span>
                        <span className="demo-account-desc">{course.examCategory} &middot; {course.subjectIds.length} subjects</span>
                      </span>
                      {selectedCourseId === course.id && <Check className="ui-dropdown-item-icon" />}
                    </button>
                  ))}
              </div>
            </FormField>
          </>
        )}

        <div className="auth-form-options">
          {step > 0 ? (
            <Button type="button" variant="ghost" onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
          ) : (
            <span />
          )}
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={goNext}>
              Continue
            </Button>
          ) : (
            <Button type="submit" loading={submitting}>
              Finish setup
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
