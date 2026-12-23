import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Layers, Pencil, Plus, Trash2, UserPlus } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog'
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable'
import { FormField } from '@/components/forms/FormField'
import { CheckboxList } from '@/components/forms/CheckboxList'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { batchSchema, type BatchFormValues } from '@/schemas/admin'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { formatDate } from '@/utils/format'
import { toast } from '@/utils/toast'
import type { Batch } from '@/types'

export function BatchManagementPage() {
  const courses = useAdminCatalogStore((s) => s.courses)
  const batches = useAdminCatalogStore((s) => s.batches)
  const createBatch = useAdminCatalogStore((s) => s.createBatch)
  const updateBatch = useAdminCatalogStore((s) => s.updateBatch)
  const deleteBatch = useAdminCatalogStore((s) => s.deleteBatch)
  const enrollStudent = useAdminCatalogStore((s) => s.enrollStudent)
  const removeStudentFromBatch = useAdminCatalogStore((s) => s.removeStudentFromBatch)
  const users = useUserAdminStore((s) => s.users)
  const faculty = users.filter((u) => u.role === 'faculty')
  const students = users.filter((u) => u.role === 'student')

  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Batch | null>(null)
  const [enrollBatchId, setEnrollBatchId] = useState<string>(batches[0]?.id ?? '')
  const [studentSearch, setStudentSearch] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(batchSchema),
    defaultValues: { name: '', courseId: '', facultyIds: [], capacity: 30, startDate: '', endDate: '' },
  })
  const selectedFacultyIds = watch('facultyIds') ?? []
  const selectedCourseId = watch('courseId')

  const filteredBatches = useMemo(
    () => batches.filter((b) => b.name.toLowerCase().includes(search.toLowerCase())),
    [batches, search],
  )

  const enrollBatch = batches.find((b) => b.id === enrollBatchId)
  const filteredStudents = students.filter((s) => s.name.toLowerCase().includes(studentSearch.toLowerCase()))

  function openCreateDialog() {
    setEditingBatch(null)
    reset({ name: '', courseId: courses[0]?.id ?? '', facultyIds: [], capacity: 30, startDate: '', endDate: '' })
    setDialogOpen(true)
  }

  function openEditDialog(batch: Batch) {
    setEditingBatch(batch)
    reset({
      name: batch.name,
      courseId: batch.courseId,
      facultyIds: batch.facultyIds,
      capacity: batch.capacity,
      startDate: batch.startDate.slice(0, 10),
      endDate: batch.endDate.slice(0, 10),
    })
    setDialogOpen(true)
  }

  function toggleFaculty(id: string) {
    const next = selectedFacultyIds.includes(id) ? selectedFacultyIds.filter((f) => f !== id) : [...selectedFacultyIds, id]
    setValue('facultyIds', next)
  }

  async function onSubmit(values: BatchFormValues) {
    await new Promise((r) => setTimeout(r, 400))
    if (editingBatch) {
      updateBatch(editingBatch.id, values)
      toast.success('Batch updated successfully')
    } else {
      const id = createBatch(values)
      setEnrollBatchId(id)
      toast.success('Batch created successfully')
    }
    setDialogOpen(false)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteBatch(deleteTarget.id)
    toast.success('Batch deleted')
    setDeleteTarget(null)
  }

  function toggleEnrollment(studentId: string) {
    if (!enrollBatch) return
    if (enrollBatch.studentIds.includes(studentId)) {
      removeStudentFromBatch(enrollBatch.id, studentId)
    } else {
      enrollStudent(enrollBatch.id, studentId)
    }
  }

  const columns: DataTableColumn<Batch>[] = [
    { key: 'name', header: 'Batch', cell: (b) => <span className="card-title">{b.name}</span> },
    {
      key: 'course',
      header: 'Course',
      cell: (b) => <span className="ui-table-cell-muted">{courses.find((c) => c.id === b.courseId)?.title ?? '—'}</span>,
    },
    {
      key: 'strength',
      header: 'Strength',
      cell: (b) => (
        <span className="ui-table-cell-muted">
          {b.studentIds.length} / {b.capacity}
        </span>
      ),
    },
    {
      key: 'dates',
      header: 'Duration',
      cell: (b) => (
        <span className="ui-table-cell-muted">
          {formatDate(b.startDate)} - {formatDate(b.endDate)}
        </span>
      ),
    },
    { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} /> },
    {
      key: 'actions',
      header: '',
      cell: (b) => (
        <div className="ui-table-actions">
          <Button variant="ghost" size="icon" onClick={() => openEditDialog(b)} aria-label="Edit batch">
            <Pencil className="ui-button-icon" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(b)} aria-label="Delete batch">
            <Trash2 className="ui-button-icon" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Batches & Enrollment"
        description="Organize students into batches and manage course enrollments."
        actions={
          <Button onClick={openCreateDialog}>
            <Plus className="ui-button-icon" /> New Batch
          </Button>
        }
      />

      <Tabs defaultValue="batches">
        <TabsList>
          <TabsTrigger value="batches">
            <Layers className="ui-dropdown-item-icon" /> Batches
          </TabsTrigger>
          <TabsTrigger value="enrollments">
            <UserPlus className="ui-dropdown-item-icon" /> Enrollments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="batches">
          <div className="management-toolbar">
            <SearchInput value={search} onChange={setSearch} placeholder="Search batches..." />
            <DataTable
              columns={columns}
              rows={filteredBatches}
              getRowId={(b) => b.id}
              pageSize={10}
              emptyTitle="No batches found"
            />
          </div>
        </TabsContent>

        <TabsContent value="enrollments">
          <div className="management-toolbar">
            <FormField label="Select batch">
              <Select value={enrollBatchId} onValueChange={setEnrollBatchId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a batch" />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            {!enrollBatch ? (
              <EmptyState title="No batch selected" description="Create a batch to manage enrollments." />
            ) : (
              <>
                <p className="card-subtitle">
                  {enrollBatch.studentIds.length} / {enrollBatch.capacity} students enrolled in {enrollBatch.name}
                </p>
                <SearchInput value={studentSearch} onChange={setStudentSearch} placeholder="Search students..." />
                <div className="checkbox-list">
                  {filteredStudents.map((student) => (
                    <label key={student.id} className="checkbox-row">
                      <Checkbox
                        checked={enrollBatch.studentIds.includes(student.id)}
                        onCheckedChange={() => toggleEnrollment(student.id)}
                      />
                      <span className="text-body">
                        {student.name} <span className="ui-table-cell-muted">({student.email})</span>
                      </span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>{editingBatch ? 'Edit Batch' : 'Create New Batch'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <DialogBody>
              <div className="form-section">
                <FormField label="Batch name" required error={errors.name?.message}>
                  <Input invalid={!!errors.name} {...register('name')} />
                </FormField>
                <FormField label="Course" required error={errors.courseId?.message}>
                  <Select value={selectedCourseId} onValueChange={(v) => setValue('courseId', v, { shouldValidate: true })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a course" />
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
                <div className="form-row" data-cols="3">
                  <FormField label="Capacity" required error={errors.capacity?.message}>
                    <Input type="number" invalid={!!errors.capacity} {...register('capacity')} />
                  </FormField>
                  <FormField label="Start date" required error={errors.startDate?.message}>
                    <Input type="date" invalid={!!errors.startDate} {...register('startDate')} />
                  </FormField>
                  <FormField label="End date" required error={errors.endDate?.message}>
                    <Input type="date" invalid={!!errors.endDate} {...register('endDate')} />
                  </FormField>
                </div>
                <FormField label="Assign Faculty">
                  <CheckboxList
                    items={faculty}
                    getId={(f) => f.id}
                    getLabel={(f) => f.name}
                    selectedIds={selectedFacultyIds}
                    onToggle={toggleFaculty}
                  />
                </FormField>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                {editingBatch ? 'Save Changes' : 'Create Batch'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete batch"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Enrolled students will lose access to this batch.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}
