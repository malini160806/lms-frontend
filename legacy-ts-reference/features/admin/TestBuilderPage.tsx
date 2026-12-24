import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, ChevronLeft, ChevronRight, FileQuestion } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { EmptyState } from '@/components/common/EmptyState'
import { DifficultyBadge } from '@/components/common/StatusBadge'
import { FormField } from '@/components/forms/FormField'
import { CheckboxList } from '@/components/forms/CheckboxList'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { testBuilderSchema, type TestBuilderFormValues } from '@/schemas/admin'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAdminSettingsStore } from '@/stores/useAdminSettingsStore'
import { useQuestionBankStore } from '@/stores/useQuestionBankStore'
import { useTestAdminStore } from '@/stores/useTestAdminStore'
import { truncate } from '@/utils/format'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/constants/routes'

const STEPS = [
  { id: 1, label: 'Test Details' },
  { id: 2, label: 'Select Questions' },
  { id: 3, label: 'Review & Publish' },
]

export function TestBuilderPage() {
  const { testId } = useParams<{ testId: string }>()
  const navigate = useNavigate()
  const isEditing = !!testId

  const courses = useAdminCatalogStore((s) => s.courses)
  const batches = useAdminCatalogStore((s) => s.batches)
  const questions = useQuestionBankStore((s) => s.questions)
  const tests = useTestAdminStore((s) => s.tests)
  const createTest = useTestAdminStore((s) => s.createTest)
  const updateTest = useTestAdminStore((s) => s.updateTest)
  const publishTest = useTestAdminStore((s) => s.publishTest)
  const adminSettings = useAdminSettingsStore((s) => s.settings)

  const existingTest = tests.find((t) => t.id === testId)
  const [step, setStep] = useState(1)
  const [questionSearch, setQuestionSearch] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(testBuilderSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'full-length',
      courseId: courses[0]?.id ?? '',
      batchIds: [],
      durationMinutes: 60,
      positiveMarksDefault: 1,
      // New tests default to the admin-configured examination defaults (Platform
      // Settings) unless the admin overrides them here; editing an existing test
      // loads its own saved values instead (see the reset() below).
      negativeMarksDefault: adminSettings.defaultNegativeMarking,
      attemptLimit: adminSettings.defaultAttemptLimit,
      startAt: '',
      endAt: '',
      questionIds: [],
    },
  })

  useEffect(() => {
    if (existingTest) {
      reset({
        title: existingTest.title,
        description: existingTest.description,
        type: existingTest.type,
        courseId: existingTest.courseId,
        batchIds: existingTest.batchIds,
        durationMinutes: existingTest.durationMinutes,
        positiveMarksDefault: existingTest.positiveMarksDefault,
        negativeMarksDefault: existingTest.negativeMarksDefault,
        attemptLimit: existingTest.attemptLimit,
        startAt: existingTest.startAt.slice(0, 16),
        endAt: existingTest.endAt.slice(0, 16),
        questionIds: existingTest.sections.flatMap((s) => s.questionIds),
      })
    }
  }, [existingTest, reset])

  const values = watch() as TestBuilderFormValues
  const courseBatches = batches.filter((b) => b.courseId === values.courseId)
  const availableQuestions = questions.filter((q) => q.courseId === values.courseId && q.approvalStatus === 'approved')
  const filteredQuestions = availableQuestions.filter((q) => q.statement.toLowerCase().includes(questionSearch.toLowerCase()))
  const selectedQuestionIds = values.questionIds ?? []
  const totalMarks = Number((selectedQuestionIds.length * (values.positiveMarksDefault || 0)).toFixed(2))

  function toggleBatch(id: string) {
    const next = (values.batchIds ?? []).includes(id) ? values.batchIds.filter((b) => b !== id) : [...(values.batchIds ?? []), id]
    setValue('batchIds', next, { shouldValidate: true })
  }

  function toggleQuestion(id: string) {
    const next = selectedQuestionIds.includes(id) ? selectedQuestionIds.filter((q) => q !== id) : [...selectedQuestionIds, id]
    setValue('questionIds', next, { shouldValidate: true })
  }

  function buildTestPayload(formValues: TestBuilderFormValues) {
    return {
      title: formValues.title,
      description: formValues.description,
      type: formValues.type,
      courseId: formValues.courseId,
      batchIds: formValues.batchIds,
      durationMinutes: formValues.durationMinutes,
      totalMarks: Number((formValues.questionIds.length * formValues.positiveMarksDefault).toFixed(2)),
      sections: [{ id: existingTest?.sections[0]?.id ?? 'sec-1', name: 'Full Test', questionIds: formValues.questionIds }],
      positiveMarksDefault: formValues.positiveMarksDefault,
      negativeMarksDefault: formValues.negativeMarksDefault,
      attemptLimit: formValues.attemptLimit,
      startAt: formValues.startAt,
      endAt: formValues.endAt,
      resultVisibility: 'immediate' as const,
      answerVisibility: 'immediate' as const,
      difficulty: 'mixed' as const,
    }
  }

  function handleSaveDraft(formValues: TestBuilderFormValues) {
    const payload = buildTestPayload(formValues)
    if (existingTest) {
      updateTest(existingTest.id, payload)
      toast.success('Test draft updated')
    } else {
      createTest(payload)
      toast.success('Test saved as draft')
    }
    navigate(ROUTES.admin.tests)
  }

  function handlePublish(formValues: TestBuilderFormValues) {
    const payload = buildTestPayload(formValues)
    if (existingTest) {
      updateTest(existingTest.id, { ...payload, status: 'published' })
    } else {
      const id = createTest(payload)
      publishTest(id)
    }
    toast.success('Test published successfully')
    navigate(ROUTES.admin.tests)
  }

  const stepValid = useMemo(() => {
    if (step === 1) return !!values.title && !!values.courseId && (values.batchIds?.length ?? 0) > 0 && !!values.startAt && !!values.endAt
    if (step === 2) return selectedQuestionIds.length > 0
    return true
  }, [step, values, selectedQuestionIds])

  return (
    <PageContainer>
      <PageHeader title={isEditing ? 'Edit Test' : 'Create New Test'} description="Build a mock test, subject test or previous year paper." />

      <div className="builder-step-list">
        {STEPS.map((s) => (
          <span key={s.id} className="builder-step-item" data-active={step === s.id ? 'true' : undefined} data-complete={step > s.id ? 'true' : undefined}>
            {step > s.id ? <Check className="ui-button-icon" /> : s.id}. {s.label}
          </span>
        ))}
      </div>

      <form className="dashboard-card" onSubmit={(e) => e.preventDefault()} noValidate>
        {step === 1 && (
          <div className="form-section">
            <FormField label="Test title" required error={errors.title?.message}>
              <Input invalid={!!errors.title} {...register('title')} />
            </FormField>
            <FormField label="Description" required error={errors.description?.message}>
              <Textarea invalid={!!errors.description} {...register('description')} />
            </FormField>
            <div className="form-row" data-cols="2">
              <FormField label="Test Type" required>
                <Select value={values.type} onValueChange={(v) => setValue('type', v as TestBuilderFormValues['type'])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-length">Full Length</SelectItem>
                    <SelectItem value="subject">Subject</SelectItem>
                    <SelectItem value="chapter">Chapter</SelectItem>
                    <SelectItem value="previous-year">Previous Year</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Course" required>
                <Select value={values.courseId} onValueChange={(v) => { setValue('courseId', v); setValue('batchIds', []); setValue('questionIds', []) }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>
            <FormField label="Eligible Batches" required error={errors.batchIds?.message}>
              <CheckboxList
                items={courseBatches}
                getId={(b) => b.id}
                getLabel={(b) => b.name}
                selectedIds={values.batchIds ?? []}
                onToggle={toggleBatch}
                emptyMessage="No batches found for this course"
              />
            </FormField>
            <div className="form-row" data-cols="3">
              <FormField label="Duration (minutes)" required error={errors.durationMinutes?.message}>
                <Input type="number" invalid={!!errors.durationMinutes} {...register('durationMinutes')} />
              </FormField>
              <FormField label="Positive marks" required>
                <Input type="number" step="any" {...register('positiveMarksDefault')} />
              </FormField>
              <FormField label="Negative marks" required>
                <Input type="number" step="any" {...register('negativeMarksDefault')} />
              </FormField>
            </div>
            <div className="form-row" data-cols="3">
              <FormField label="Attempt limit" required>
                <Input type="number" {...register('attemptLimit')} />
              </FormField>
              <FormField label="Start date & time" required error={errors.startAt?.message}>
                <Input type="datetime-local" invalid={!!errors.startAt} {...register('startAt')} />
              </FormField>
              <FormField label="End date & time" required error={errors.endAt?.message}>
                <Input type="datetime-local" invalid={!!errors.endAt} {...register('endAt')} />
              </FormField>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="form-section">
            <div className="card-header">
              <p className="card-title">Select Questions ({selectedQuestionIds.length} selected)</p>
              <span className="ui-table-cell-muted">Total marks: {totalMarks}</span>
            </div>
            <SearchInput value={questionSearch} onChange={setQuestionSearch} placeholder="Search questions..." />
            {filteredQuestions.length === 0 ? (
              <EmptyState icon={FileQuestion} title="No approved questions available" description="Approve questions in the Question Bank for this course first." />
            ) : (
              <div className="question-picker-list">
                {filteredQuestions.map((q) => (
                  <label className="question-picker-row" key={q.id}>
                    <Checkbox checked={selectedQuestionIds.includes(q.id)} onCheckedChange={() => toggleQuestion(q.id)} />
                    <span>
                      <p className="text-body">{truncate(q.statement, 100)}</p>
                      <span className="ui-table-actions">
                        <DifficultyBadge difficulty={q.difficulty} />
                        <span className="ui-table-cell-muted">{q.marks} marks</span>
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="form-section">
            <p className="card-title">Review Test Summary</p>
            <div className="detail-list" data-cols="3">
              <div className="detail-list-item">
                <span className="detail-list-label">Title</span>
                <span className="detail-list-value">{values.title || '—'}</span>
              </div>
              <div className="detail-list-item">
                <span className="detail-list-label">Course</span>
                <span className="detail-list-value">{courses.find((c) => c.id === values.courseId)?.title ?? '—'}</span>
              </div>
              <div className="detail-list-item">
                <span className="detail-list-label">Type</span>
                <span className="detail-list-value">{values.type}</span>
              </div>
              <div className="detail-list-item">
                <span className="detail-list-label">Duration</span>
                <span className="detail-list-value">{values.durationMinutes} minutes</span>
              </div>
              <div className="detail-list-item">
                <span className="detail-list-label">Questions</span>
                <span className="detail-list-value">{selectedQuestionIds.length}</span>
              </div>
              <div className="detail-list-item">
                <span className="detail-list-label">Total Marks</span>
                <span className="detail-list-value">{totalMarks}</span>
              </div>
              <div className="detail-list-item">
                <span className="detail-list-label">Eligible Batches</span>
                <span className="detail-list-value">{values.batchIds?.length ?? 0}</span>
              </div>
              <div className="detail-list-item">
                <span className="detail-list-label">Attempt limit</span>
                <span className="detail-list-value">{values.attemptLimit}</span>
              </div>
              <div className="detail-list-item">
                <span className="detail-list-label">Window</span>
                <span className="detail-list-value">
                  {values.startAt || '—'} to {values.endAt || '—'}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="card-footer">
          <Button type="button" variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
            <ChevronLeft className="ui-button-icon" /> Back
          </Button>
          {step < 3 ? (
            <Button type="button" onClick={() => setStep((s) => Math.min(3, s + 1))} disabled={!stepValid}>
              Next <ChevronRight className="ui-button-icon" />
            </Button>
          ) : (
            <div className="ui-table-actions">
              <Button type="button" variant="outline" onClick={handleSubmit(handleSaveDraft)}>
                Save Draft
              </Button>
              <Button type="button" onClick={handleSubmit(handlePublish)}>
                Publish Test
              </Button>
            </div>
          )}
        </div>
      </form>
    </PageContainer>
  )
}
