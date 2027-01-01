import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FileCheck2, Upload } from 'lucide-react'
import { FormField } from '@/components/ui/FormField'
import { statusStepSchema } from '@/schemas/onboardingSchemas'
import { useOnboardingStore } from '@/store/onboardingStore'
import { cn } from '@/utils/cn'

const STATUS_OPTIONS = [
  { value: 'student', label: 'Student' },
  { value: 'working', label: 'Working Professional' },
  { value: 'fulltime', label: 'Full Time GATE Aspirant' },
  { value: 'other', label: 'Other' },
]

const DOCUMENT_TYPES = [
  { key: 'aadhaar', label: 'Aadhaar (demo upload only)' },
  { key: 'pan', label: 'PAN (demo upload only)' },
]

function DocumentUploadTile({ docKey, label }) {
  const inputRef = useRef(null)
  const documents = useOnboardingStore((s) => s.documents)
  const attachDocument = useOnboardingStore((s) => s.attachDocument)
  const fileName = documents[docKey]

  return (
    <div
      className={cn('upload-tile', fileName && 'has-file')}
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          inputRef.current?.click()
        }
      }}
    >
      {fileName ? <FileCheck2 size={20} strokeWidth={1.75} /> : <Upload size={20} strokeWidth={1.75} />}
      <div>
        <div className="text-body">{label}</div>
        <div className="text-secondary">{fileName ?? 'No file selected - demonstration only, never stored'}</div>
      </div>
      <input
        ref={inputRef}
        type="file"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) attachDocument(docKey, file.name)
        }}
      />
    </div>
  )
}

export function StatusStep({ formId, defaultValues, onSubmit }) {
  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(statusStepSchema), defaultValues })
  const status = watch('status')

  return (
    <form id={formId} className="stack stack-lg" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <h2 className="heading-sm">Current status &amp; ID</h2>
        <p className="text-secondary">Optional ID verification for exam certificates.</p>
      </div>

      <FormField label="Which best describes you?" error={errors.status?.message}>
        <div className="radio-option-grid">
          {STATUS_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              className={cn('radio-option', status === option.value && 'is-selected')}
              onClick={() => setValue('status', option.value, { shouldValidate: true })}
            >
              {option.label}
            </button>
          ))}
        </div>
      </FormField>

      <FormField label="Identity documents (optional)" hint="Demonstration only. Real ID documents are never stored.">
        <div className="stack stack-sm">
          {DOCUMENT_TYPES.map((doc) => (
            <DocumentUploadTile key={doc.key} docKey={doc.key} label={doc.label} />
          ))}
        </div>
      </FormField>
    </form>
  )
}
