import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Copy, Pencil, Plus, Trash2, XCircle } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { StatusBadge, DifficultyBadge } from '@/components/common/StatusBadge'
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog'
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable'
import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { questionSchema, type QuestionFormValues } from '@/schemas/admin'
import { DIFFICULTY_LEVELS, QUESTION_TYPES } from '@/constants/options'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useQuestionBankStore } from '@/stores/useQuestionBankStore'
import { useSyllabusStore } from '@/stores/useSyllabusStore'
import { truncate } from '@/utils/format'
import { toast } from '@/utils/toast'
import type { FacultyProfile, Question } from '@/types'

const DEFAULT_OPTIONS = [
  { id: 'a', text: '' },
  { id: 'b', text: '' },
  { id: 'c', text: '' },
  { id: 'd', text: '' },
]

export function QuestionBankPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const isFaculty = currentUser?.role === 'faculty'
  const facultyCourseIds = isFaculty ? (currentUser as FacultyProfile).assignedCourseIds : null

  const courses = useAdminCatalogStore((s) => s.courses).filter((c) => !facultyCourseIds || facultyCourseIds.includes(c.id))
  const subjects = useSyllabusStore((s) => s.subjects)
  const chapters = useSyllabusStore((s) => s.chapters)
  const topics = useSyllabusStore((s) => s.topics)
  const questions = useQuestionBankStore((s) => s.questions)
  const createQuestion = useQuestionBankStore((s) => s.createQuestion)
  const updateQuestion = useQuestionBankStore((s) => s.updateQuestion)
  const deleteQuestion = useQuestionBankStore((s) => s.deleteQuestion)
  const duplicateQuestion = useQuestionBankStore((s) => s.duplicateQuestion)
  const setApprovalStatus = useQuestionBankStore((s) => s.setApprovalStatus)

  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [approvalFilter, setApprovalFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const [deleteTarget, setDeleteTarget] = useState<Question | null>(null)

  const scopedQuestions = facultyCourseIds ? questions.filter((q) => facultyCourseIds.includes(q.courseId)) : questions

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(questionSchema),
    defaultValues: { courseId: courses[0]?.id ?? '', subjectId: '', chapterId: '', topicId: '', type: 'mcq', difficulty: 'medium', statement: '', explanation: '', marks: 1, negativeMarks: 0.33 },
  })
  const formValues = watch()
  const formCourseId = formValues.courseId
  const formSubjectId = formValues.subjectId
  const formChapterId = formValues.chapterId
  const formType = formValues.type
  const correctOptionIds = formValues.correctOptionIds ?? []

  const formSubjects = subjects.filter((s) => s.courseId === formCourseId)
  const formChapters = chapters.filter((c) => c.subjectId === formSubjectId)
  const formTopics = topics.filter((t) => t.chapterId === formChapterId)

  const subjectOptions = [{ value: 'all', label: 'All Subjects' }, ...subjects.map((s) => ({ value: s.id, label: s.name }))]
  const typeOptions = [{ value: 'all', label: 'All Types' }, ...QUESTION_TYPES]
  const difficultyOptions = [{ value: 'all', label: 'All Difficulty' }, ...DIFFICULTY_LEVELS]
  const approvalOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'draft', label: 'Draft' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ]

  const filteredQuestions = useMemo(
    () =>
      scopedQuestions
        .filter((q) => q.statement.toLowerCase().includes(search.toLowerCase()))
        .filter((q) => subjectFilter === 'all' || q.subjectId === subjectFilter)
        .filter((q) => typeFilter === 'all' || q.type === typeFilter)
        .filter((q) => difficultyFilter === 'all' || q.difficulty === difficultyFilter)
        .filter((q) => approvalFilter === 'all' || q.approvalStatus === approvalFilter)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [scopedQuestions, search, subjectFilter, typeFilter, difficultyFilter, approvalFilter],
  )

  function openCreateDialog() {
    setEditingQuestion(null)
    setOptions(DEFAULT_OPTIONS)
    reset({
      courseId: courses[0]?.id ?? '',
      subjectId: '',
      chapterId: '',
      topicId: '',
      type: 'mcq',
      difficulty: 'medium',
      statement: '',
      explanation: '',
      marks: 1,
      negativeMarks: 0.33,
      correctOptionIds: [],
    })
    setDialogOpen(true)
  }

  function openEditDialog(question: Question) {
    setEditingQuestion(question)
    setOptions(question.options ?? DEFAULT_OPTIONS)
    reset({
      courseId: question.courseId,
      subjectId: question.subjectId,
      chapterId: question.chapterId,
      topicId: question.topicId,
      type: question.type,
      difficulty: question.difficulty,
      statement: question.statement,
      explanation: question.explanation,
      marks: question.marks,
      negativeMarks: question.negativeMarks,
      correctOptionIds: question.correctOptionIds ?? [],
      numericalMin: question.numericalAnswer?.min,
      numericalMax: question.numericalAnswer?.max,
      numericalUnit: question.numericalAnswer?.unit,
      assertionText: question.assertionText,
      reasonText: question.reasonText,
    })
    setDialogOpen(true)
  }

  function toggleCorrectOption(id: string) {
    const next = correctOptionIds.includes(id)
      ? correctOptionIds.filter((o) => o !== id)
      : formType === 'mcq'
        ? [id]
        : [...correctOptionIds, id]
    setValue('correctOptionIds', next)
  }

  function updateOptionText(id: string, text: string) {
    const next = options.map((o) => (o.id === id ? { ...o, text } : o))
    setOptions(next)
    setValue('options', next)
  }

  async function onSubmit(values: QuestionFormValues) {
    await new Promise((r) => setTimeout(r, 400))
    // Trailing option rows left blank (a question may only need 2 or 3 options) are
    // dropped here rather than persisted, and correctOptionIds is narrowed to match.
    const filledOptions = options.filter((o) => o.text.trim().length > 0)
    const filledOptionIds = new Set(filledOptions.map((o) => o.id))
    const filteredCorrectOptionIds = (values.correctOptionIds ?? []).filter((id) => filledOptionIds.has(id))
    const base = {
      courseId: values.courseId,
      subjectId: values.subjectId,
      chapterId: values.chapterId,
      topicId: values.topicId,
      type: values.type,
      difficulty: values.difficulty,
      statement: values.statement,
      explanation: values.explanation,
      marks: values.marks,
      negativeMarks: values.negativeMarks,
      tags: [] as string[],
      createdBy: currentUser?.id ?? 'faculty-1',
      ...(values.type === 'mcq' || values.type === 'msq'
        ? { options: filledOptions, correctOptionIds: filteredCorrectOptionIds }
        : {}),
      ...(values.type === 'numerical'
        ? { numericalAnswer: { min: values.numericalMin ?? 0, max: values.numericalMax ?? 0, unit: values.numericalUnit } }
        : {}),
      ...(values.type === 'assertion-reason'
        ? {
            assertionText: values.assertionText ?? '',
            reasonText: values.reasonText ?? '',
            options: filledOptions.length ? filledOptions : DEFAULT_OPTIONS,
            correctOptionIds: filteredCorrectOptionIds,
          }
        : {}),
    }

    if (editingQuestion) {
      updateQuestion(editingQuestion.id, base)
      toast.success('Question updated successfully')
    } else {
      createQuestion(base as Omit<Question, 'id' | 'createdAt' | 'approvalStatus'>)
      toast.success('Question saved successfully')
    }
    setDialogOpen(false)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteQuestion(deleteTarget.id)
    toast.success('Question deleted')
    setDeleteTarget(null)
  }

  const columns: DataTableColumn<Question>[] = [
    {
      key: 'statement',
      header: 'Question',
      cell: (q) => <span className="card-title">{truncate(q.statement, 70)}</span>,
    },
    { key: 'type', header: 'Type', cell: (q) => <Badge tone="info">{q.type.toUpperCase()}</Badge> },
    { key: 'difficulty', header: 'Difficulty', cell: (q) => <DifficultyBadge difficulty={q.difficulty} /> },
    {
      key: 'subject',
      header: 'Subject',
      cell: (q) => <span className="ui-table-cell-muted">{subjects.find((s) => s.id === q.subjectId)?.name ?? '—'}</span>,
    },
    { key: 'marks', header: 'Marks', cell: (q) => <span className="ui-table-cell-muted">+{q.marks} / -{q.negativeMarks}</span> },
    { key: 'status', header: 'Status', cell: (q) => <StatusBadge status={q.approvalStatus} /> },
    {
      key: 'actions',
      header: '',
      cell: (q) => (
        <div className="ui-table-actions">
          {!isFaculty && q.approvalStatus === 'pending' && (
            <>
              <Button variant="ghost" size="icon" onClick={() => { setApprovalStatus(q.id, 'approved'); toast.success('Question approved') }} aria-label="Approve">
                <CheckCircle2 className="ui-button-icon" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => { setApprovalStatus(q.id, 'rejected'); toast.success('Question rejected') }} aria-label="Reject">
                <XCircle className="ui-button-icon" />
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon" onClick={() => duplicateQuestion(q.id)} aria-label="Duplicate">
            <Copy className="ui-button-icon" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => openEditDialog(q)} aria-label="Edit">
            <Pencil className="ui-button-icon" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(q)} aria-label="Delete">
            <Trash2 className="ui-button-icon" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Question Bank"
        description="Create, review and manage practice and examination questions."
        actions={
          <Button onClick={openCreateDialog}>
            <Plus className="ui-button-icon" /> New Question
          </Button>
        }
      />

      <div className="management-toolbar">
        <div className="management-toolbar-row">
          <div className="management-toolbar-filters">
            <SearchInput value={search} onChange={setSearch} placeholder="Search question statement..." />
            <FilterDropdown label="Subject" options={subjectOptions} value={subjectFilter} onChange={setSubjectFilter} />
            <FilterDropdown label="Type" options={typeOptions} value={typeFilter} onChange={setTypeFilter} />
            <FilterDropdown label="Difficulty" options={difficultyOptions} value={difficultyFilter} onChange={setDifficultyFilter} />
            <FilterDropdown label="Status" options={approvalOptions} value={approvalFilter} onChange={setApprovalFilter} />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filteredQuestions}
          getRowId={(q) => q.id}
          pageSize={10}
          emptyTitle="No questions found"
          emptyDescription="Create a new question or adjust your filters."
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent size="xl">
          <DialogHeader>
            <DialogTitle>{editingQuestion ? 'Edit Question' : 'Create New Question'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <DialogBody>
              <div className="form-section">
                <div className="form-row" data-cols="3">
                  <FormField label="Course" required>
                    <Select value={formCourseId} onValueChange={(v) => { setValue('courseId', v); setValue('subjectId', ''); setValue('chapterId', ''); setValue('topicId', '') }}>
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
                  <FormField label="Subject" required error={errors.subjectId?.message}>
                    <Select value={formSubjectId} onValueChange={(v) => { setValue('subjectId', v, { shouldValidate: true }); setValue('chapterId', ''); setValue('topicId', '') }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent>
                        {formSubjects.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="Chapter" required error={errors.chapterId?.message}>
                    <Select value={formChapterId} onValueChange={(v) => { setValue('chapterId', v, { shouldValidate: true }); setValue('topicId', '') }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select chapter" />
                      </SelectTrigger>
                      <SelectContent>
                        {formChapters.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>
                <FormField label="Topic" required error={errors.topicId?.message}>
                  <Select value={formValues.topicId} onValueChange={(v) => setValue('topicId', v, { shouldValidate: true })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select topic" />
                    </SelectTrigger>
                    <SelectContent>
                      {formTopics.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>

                <div className="form-row" data-cols="2">
                  <FormField label="Question Type" required>
                    <Select value={formType} onValueChange={(v) => setValue('type', v as QuestionFormValues['type'])}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {QUESTION_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="Difficulty" required>
                    <Select value={formValues.difficulty} onValueChange={(v) => setValue('difficulty', v as QuestionFormValues['difficulty'])}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DIFFICULTY_LEVELS.map((d) => (
                          <SelectItem key={d.value} value={d.value}>
                            {d.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>

                <FormField label="Question Statement" required error={errors.statement?.message}>
                  <Textarea invalid={!!errors.statement} {...register('statement')} />
                </FormField>

                {formType === 'assertion-reason' && (
                  <div className="form-row" data-cols="2">
                    <FormField label="Assertion (A)">
                      <Textarea {...register('assertionText')} />
                    </FormField>
                    <FormField label="Reason (R)">
                      <Textarea {...register('reasonText')} />
                    </FormField>
                  </div>
                )}

                {(formType === 'mcq' || formType === 'msq') && (
                  <FormField
                    label="Answer Options"
                    hint={formType === 'msq' ? 'Select all correct options' : 'Select the correct option'}
                    error={errors.options?.message ?? errors.correctOptionIds?.message}
                  >
                    <div className="form-section">
                      {options.map((opt) => (
                        <div className="checkbox-row" key={opt.id}>
                          <Checkbox checked={correctOptionIds.includes(opt.id)} onCheckedChange={() => toggleCorrectOption(opt.id)} />
                          <Input
                            value={opt.text}
                            onChange={(e) => updateOptionText(opt.id, e.target.value)}
                            placeholder={`Option ${opt.id.toUpperCase()} (leave blank if unused)`}
                          />
                        </div>
                      ))}
                    </div>
                  </FormField>
                )}

                {formType === 'assertion-reason' && (
                  <FormField label="Correct relationship" error={errors.options?.message ?? errors.correctOptionIds?.message}>
                    <div className="form-section">
                      {options.map((opt) => (
                        <div className="checkbox-row" key={opt.id}>
                          <Checkbox checked={correctOptionIds.includes(opt.id)} onCheckedChange={() => toggleCorrectOption(opt.id)} />
                          <Input value={opt.text} onChange={(e) => updateOptionText(opt.id, e.target.value)} placeholder={`Option ${opt.id.toUpperCase()}`} />
                        </div>
                      ))}
                    </div>
                  </FormField>
                )}

                {formType === 'numerical' && (
                  <div className="form-row" data-cols="3">
                    <FormField label="Min value">
                      <Input type="number" step="any" {...register('numericalMin')} />
                    </FormField>
                    <FormField label="Max value">
                      <Input type="number" step="any" {...register('numericalMax')} />
                    </FormField>
                    <FormField label="Unit">
                      <Input {...register('numericalUnit')} />
                    </FormField>
                  </div>
                )}

                <FormField label="Explanation" required error={errors.explanation?.message}>
                  <Textarea invalid={!!errors.explanation} {...register('explanation')} />
                </FormField>

                <div className="form-row" data-cols="2">
                  <FormField label="Positive marks" required error={errors.marks?.message}>
                    <Input type="number" step="any" invalid={!!errors.marks} {...register('marks')} />
                  </FormField>
                  <FormField label="Negative marks" required error={errors.negativeMarks?.message}>
                    <Input type="number" step="any" invalid={!!errors.negativeMarks} {...register('negativeMarks')} />
                  </FormField>
                </div>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                {editingQuestion ? 'Save Changes' : 'Save Question'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete question"
        description="Are you sure you want to delete this question? It will be removed from any tests that reference it."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}
