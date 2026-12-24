import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField, Input } from '@/components/ui/FormField'
import { educationStepSchema } from '@/schemas/onboardingSchemas'

const QUALIFICATIONS = ['Diploma', "Bachelor's Degree", "Master's Degree"]
const YEARS_OF_STUDY = ['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Graduated']

export function EducationStep({ formId, defaultValues, onNext }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(educationStepSchema), defaultValues })

  return (
    <form id={formId} className="stack stack-lg" onSubmit={handleSubmit(onNext)} noValidate>
      <div>
        <h2 className="heading-sm">Education background</h2>
        <p className="text-secondary">Used to tailor GATE Civil and SSC JE study plans.</p>
      </div>

      <FormField label="Highest qualification" htmlFor="qualification" error={errors.qualification?.message}>
        <select id="qualification" className="select" {...register('qualification')}>
          <option value="">Select qualification</option>
          {QUALIFICATIONS.map((q) => (
            <option key={q} value={q}>
              {q}
            </option>
          ))}
        </select>
      </FormField>

      <div className="onboarding-grid-2">
        <FormField label="Degree" htmlFor="degree" error={errors.degree?.message}>
          <Input id="degree" placeholder="B.E. Civil Engineering" hasError={!!errors.degree} {...register('degree')} />
        </FormField>
        <FormField label="Department" htmlFor="department" error={errors.department?.message}>
          <Input id="department" placeholder="Civil Engineering" hasError={!!errors.department} {...register('department')} />
        </FormField>
      </div>

      <FormField label="College" htmlFor="college" error={errors.college?.message}>
        <Input id="college" placeholder="Your college name" hasError={!!errors.college} {...register('college')} />
      </FormField>

      <div className="onboarding-grid-2">
        <FormField label="Graduation year" htmlFor="graduationYear" error={errors.graduationYear?.message}>
          <Input id="graduationYear" type="number" placeholder="2026" hasError={!!errors.graduationYear} {...register('graduationYear')} />
        </FormField>
        <FormField label="Current year of study" htmlFor="currentYearOfStudy" error={errors.currentYearOfStudy?.message}>
          <select id="currentYearOfStudy" className="select" {...register('currentYearOfStudy')}>
            <option value="">Select</option>
            {YEARS_OF_STUDY.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </FormField>
      </div>
    </form>
  )
}
