import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField, Input } from '@/components/ui/FormField'
import { personalStepSchema } from '@/schemas/onboardingSchemas'
import { cn } from '@/utils/cn'

const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
]

export function PersonalStep({ formId, defaultValues, onNext }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(personalStepSchema), defaultValues })
  const gender = watch('gender')

  return (
    <form id={formId} className="stack stack-lg" onSubmit={handleSubmit(onNext)} noValidate>
      <div>
        <h2 className="heading-sm">Personal and emergency contact</h2>
        <p className="text-secondary">This helps your batch mentors reach you.</p>
      </div>

      <FormField label="Gender" error={errors.gender?.message}>
        <div className="row row-gap-sm">
          {GENDERS.map((g) => (
            <button
              type="button"
              key={g.value}
              className={cn('chip', gender === g.value && 'is-selected')}
              onClick={() => setValue('gender', g.value, { shouldValidate: true })}
            >
              {g.label}
            </button>
          ))}
        </div>
      </FormField>

      <FormField label="Date of birth" htmlFor="dateOfBirth" error={errors.dateOfBirth?.message}>
        <Input id="dateOfBirth" type="date" hasError={!!errors.dateOfBirth} {...register('dateOfBirth')} />
      </FormField>

      <FormField label="Emergency contact name" htmlFor="emergencyContactName" error={errors.emergencyContactName?.message}>
        <Input id="emergencyContactName" placeholder="Full name" hasError={!!errors.emergencyContactName} {...register('emergencyContactName')} />
      </FormField>

      <div className="onboarding-grid-2">
        <FormField label="Relationship" htmlFor="emergencyContactRelationship" error={errors.emergencyContactRelationship?.message}>
          <Input id="emergencyContactRelationship" placeholder="e.g. Parent" hasError={!!errors.emergencyContactRelationship} {...register('emergencyContactRelationship')} />
        </FormField>
        <FormField label="Phone" htmlFor="emergencyContactPhone" error={errors.emergencyContactPhone?.message}>
          <Input id="emergencyContactPhone" placeholder="10-digit number" hasError={!!errors.emergencyContactPhone} {...register('emergencyContactPhone')} />
        </FormField>
      </div>
    </form>
  )
}
