import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog'
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable'
import { FormField } from '@/components/forms/FormField'
import { CheckboxList } from '@/components/forms/CheckboxList'
import { SearchInput } from '@/components/common/SearchInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { challengeSchema, type ChallengeFormValues } from '@/schemas/admin'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useQuestionBankStore } from '@/stores/useQuestionBankStore'
import { useTestAdminStore } from '@/stores/useTestAdminStore'
import { challengeAttempts } from '@/data/engagement'
import { formatDate, truncate } from '@/utils/format'
import { toast } from '@/utils/toast'
import type { DailyChallenge } from '@/types'

export function ChallengeManagementPage() {
  const courses = useAdminCatalogStore((s) => s.courses)
  const batches = useAdminCatalogStore((s) => s.batches)
  const allQuestions = useQuestionBankStore((s) => s.questions)
  const questions = allQuestions.filter((q) => q.approvalStatus === 'approved')
  const challenges = useTestAdminStore((s) => s.challenges)
  const createChallenge = useTestAdminStore((s) => s.createChallenge)
  const updateChallenge = useTestAdminStore((s) => s.updateChallenge)
  const deleteChallenge = useTestAdminStore((s) => s.deleteChallenge)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<DailyChallenge | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DailyChallenge | null>(null)
  const [questionSearch, setQuestionSearch] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(challengeSchema),
    defaultValues: { title: '', date: '', durationMinutes: 10, courseIds: [], batchIds: [], questionIds: [] },
  })
  const values = watch()
  const filteredQuestions = questions.filter((q) => q.statement.toLowerCase().includes(questionSearch.toLowerCase()))

  const sortedChallenges = useMemo(() => [...challenges].sort((a, b) => (a.date < b.date ? 1 : -1)), [challenges])

  function openCreateDialog() {
    setEditing(null)
    reset({ title: '', date: new Date().toISOString().slice(0, 10), durationMinutes: 10, courseIds: [], batchIds: [], questionIds: [] })
    setDialogOpen(true)
  }

  function openEditDialog(challenge: DailyChallenge) {
    setEditing(challenge)
    reset({
      title: challenge.title,
      date: challenge.date,
      durationMinutes: challenge.durationMinutes,
      courseIds: challenge.courseIds,
      batchIds: challenge.batchIds,
      questionIds: challenge.questionIds,
    })
    setDialogOpen(true)
  }

  function toggleIn(field: 'courseIds' | 'batchIds' | 'questionIds', id: string) {
    const current = values[field] ?? []
    setValue(field, current.includes(id) ? current.filter((v) => v !== id) : [...current, id])
  }

  async function onSubmit(formValues: ChallengeFormValues) {
    await new Promise((r) => setTimeout(r, 300))
    if (editing) {
      updateChallenge(editing.id, formValues)
      toast.success('Daily challenge updated')
    } else {
      createChallenge(formValues)
      toast.success('Daily challenge scheduled')
    }
    setDialogOpen(false)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteChallenge(deleteTarget.id)
    toast.success('Daily challenge deleted')
    setDeleteTarget(null)
  }

  const columns: DataTableColumn<DailyChallenge>[] = [
    { key: 'title', header: 'Challenge', cell: (c) => <span className="card-title">{c.title}</span> },
    { key: 'date', header: 'Date', cell: (c) => <span className="ui-table-cell-muted">{formatDate(c.date)}</span> },
    { key: 'questions', header: 'Questions', cell: (c) => <span className="ui-table-cell-muted">{c.questionIds.length}</span> },
    { key: 'duration', header: 'Duration', cell: (c) => <span className="ui-table-cell-muted">{c.durationMinutes} min</span> },
    {
      key: 'participation',
      header: 'Participation',
      cell: (c) => <span className="ui-table-cell-muted">{challengeAttempts.filter((a) => a.challengeId === c.id).length} attempts</span>,
    },
    { key: 'status', header: 'Status', cell: (c) => <StatusBadge status={c.status} /> },
    {
      key: 'actions',
      header: '',
      cell: (c) => (
        <div className="ui-table-actions">
          <Button variant="ghost" size="icon" onClick={() => openEditDialog(c)} aria-label="Edit challenge">
            <Pencil className="ui-button-icon" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(c)} aria-label="Delete challenge">
            <Trash2 className="ui-button-icon" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Daily Challenge Management"
        description="Schedule and manage daily challenges for students."
        actions={
          <Button onClick={openCreateDialog}>
            <Plus className="ui-button-icon" /> Schedule Challenge
          </Button>
        }
      />

      <DataTable columns={columns} rows={sortedChallenges} getRowId={(c) => c.id} pageSize={10} emptyTitle="No daily challenges scheduled" />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Daily Challenge' : 'Schedule Daily Challenge'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <DialogBody>
              <div className="form-section">
                <FormField label="Title" required error={errors.title?.message}>
                  <Input invalid={!!errors.title} {...register('title')} />
                </FormField>
                <div className="form-row" data-cols="2">
                  <FormField label="Date" required error={errors.date?.message}>
                    <Input type="date" invalid={!!errors.date} {...register('date')} />
                  </FormField>
                  <FormField label="Duration (minutes)" required error={errors.durationMinutes?.message}>
                    <Input type="number" invalid={!!errors.durationMinutes} {...register('durationMinutes')} />
                  </FormField>
                </div>
                <FormField label="Applicable Courses" required error={errors.courseIds?.message}>
                  <CheckboxList items={courses} getId={(c) => c.id} getLabel={(c) => c.title} selectedIds={values.courseIds ?? []} onToggle={(id) => toggleIn('courseIds', id)} />
                </FormField>
                <FormField label="Applicable Batches">
                  <CheckboxList items={batches} getId={(b) => b.id} getLabel={(b) => b.name} selectedIds={values.batchIds ?? []} onToggle={(id) => toggleIn('batchIds', id)} />
                </FormField>
                <FormField label={`Questions (${(values.questionIds ?? []).length} selected)`} required error={errors.questionIds?.message}>
                  <SearchInput value={questionSearch} onChange={setQuestionSearch} placeholder="Search questions..." />
                  <div className="question-picker-list">
                    {filteredQuestions.map((q) => (
                      <label className="question-picker-row" key={q.id}>
                        <Checkbox checked={(values.questionIds ?? []).includes(q.id)} onCheckedChange={() => toggleIn('questionIds', q.id)} />
                        <span className="text-body">{truncate(q.statement, 90)}</span>
                      </label>
                    ))}
                  </div>
                </FormField>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                <Sparkles className="ui-button-icon" /> {editing ? 'Save Changes' : 'Schedule Challenge'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete daily challenge"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}
