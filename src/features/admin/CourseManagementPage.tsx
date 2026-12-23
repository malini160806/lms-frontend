import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { BookOpen, Copy, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog'
import { FormField } from '@/components/forms/FormField'
import { CheckboxList } from '@/components/forms/CheckboxList'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { courseSchema, type CourseFormValues } from '@/schemas/admin'
import { TARGET_EXAMS } from '@/constants/options'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { formatCurrencyINR, formatDate } from '@/utils/format'
import { toast } from '@/utils/toast'
import type { Course } from '@/types'

export function CourseManagementPage() {
  const courses = useAdminCatalogStore((s) => s.courses)
  const createCourse = useAdminCatalogStore((s) => s.createCourse)
  const updateCourse = useAdminCatalogStore((s) => s.updateCourse)
  const deleteCourse = useAdminCatalogStore((s) => s.deleteCourse)
  const duplicateCourse = useAdminCatalogStore((s) => s.duplicateCourse)
  const toggleCoursePublish = useAdminCatalogStore((s) => s.toggleCoursePublish)
  const users = useUserAdminStore((s) => s.users)
  const faculty = users.filter((u) => u.role === 'faculty')

  const [search, setSearch] = useState('')
  const [examFilter, setExamFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: { title: '', description: '', examCategory: 'GATE', validityDays: 365, price: 0, facultyIds: [] },
  })
  const selectedFacultyIds = watch('facultyIds') ?? []

  const examOptions = [{ value: 'all', label: 'All Exams' }, ...TARGET_EXAMS.map((e) => ({ value: e, label: e }))]

  const filteredCourses = useMemo(
    () =>
      courses
        .filter((c) => c.title.toLowerCase().includes(search.toLowerCase()))
        .filter((c) => examFilter === 'all' || c.examCategory === examFilter),
    [courses, search, examFilter],
  )

  function openCreateDialog() {
    setEditingCourse(null)
    reset({ title: '', description: '', examCategory: 'GATE', validityDays: 365, price: 0, facultyIds: [] })
    setDialogOpen(true)
  }

  function openEditDialog(course: Course) {
    setEditingCourse(course)
    reset({
      title: course.title,
      description: course.description,
      examCategory: course.examCategory,
      validityDays: course.validityDays,
      price: course.price,
      facultyIds: course.facultyIds,
    })
    setDialogOpen(true)
  }

  function toggleFaculty(id: string) {
    const next = selectedFacultyIds.includes(id) ? selectedFacultyIds.filter((f) => f !== id) : [...selectedFacultyIds, id]
    setValue('facultyIds', next)
  }

  async function onSubmit(values: CourseFormValues) {
    await new Promise((r) => setTimeout(r, 400))
    if (editingCourse) {
      updateCourse(editingCourse.id, values)
      toast.success('Course updated successfully')
    } else {
      createCourse({ ...values, thumbnailUrl: '/assets/images/course-placeholder.svg', subjectIds: [] })
      toast.success('Course created successfully')
    }
    setDialogOpen(false)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteCourse(deleteTarget.id)
    toast.success('Course deleted')
    setDeleteTarget(null)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Course Management"
        description="Create, publish and manage preparation courses offered on the platform."
        actions={
          <Button onClick={openCreateDialog}>
            <Plus className="ui-button-icon" /> New Course
          </Button>
        }
      />

      <div className="management-toolbar">
        <div className="management-toolbar-row">
          <div className="management-toolbar-filters">
            <SearchInput value={search} onChange={setSearch} placeholder="Search courses..." />
            <FilterDropdown label="Exam" options={examOptions} value={examFilter} onChange={setExamFilter} />
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <EmptyState icon={BookOpen} title="No courses found" description="Create a new course or adjust your filters." />
        ) : (
          <div className="grid-responsive-3">
            {filteredCourses.map((course) => (
              <div className="course-card" key={course.id}>
                <div className="course-card-thumb">
                  <BookOpen className="course-card-thumb-icon" />
                </div>
                <div className="course-card-body">
                  <div className="card-header">
                    <div>
                      <p className="card-title">{course.title}</p>
                      <p className="card-subtitle">{course.examCategory}</p>
                    </div>
                    <StatusBadge status={course.status} />
                  </div>
                  <p className="card-subtitle">{course.description}</p>
                  <div className="course-card-meta-row">
                    <span className="course-card-meta-item">{course.studentCount} students</span>
                    <span className="course-card-meta-item">{formatCurrencyINR(course.price)}</span>
                    <span className="course-card-meta-item">Valid {course.validityDays}d</span>
                  </div>
                  <p className="ui-table-cell-muted">Updated {formatDate(course.updatedAt)}</p>
                  <div className="card-footer">
                    <Button variant="ghost" size="sm" onClick={() => toggleCoursePublish(course.id)}>
                      {course.status === 'published' ? (
                        <>
                          <EyeOff className="ui-button-icon" /> Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="ui-button-icon" /> Publish
                        </>
                      )}
                    </Button>
                    <div className="ui-table-actions">
                      <Button variant="ghost" size="icon" onClick={() => duplicateCourse(course.id)} aria-label="Duplicate course">
                        <Copy className="ui-button-icon" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(course)} aria-label="Edit course">
                        <Pencil className="ui-button-icon" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(course)} aria-label="Delete course">
                        <Trash2 className="ui-button-icon" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>{editingCourse ? 'Edit Course' : 'Create New Course'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <DialogBody>
              <div className="form-section">
                <FormField label="Course title" required error={errors.title?.message}>
                  <Input invalid={!!errors.title} {...register('title')} />
                </FormField>
                <FormField label="Description" required error={errors.description?.message}>
                  <Textarea invalid={!!errors.description} {...register('description')} />
                </FormField>
                <div className="form-row" data-cols="3">
                  <FormField label="Exam Category" required>
                    <Select defaultValue="GATE" onValueChange={(v) => setValue('examCategory', v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TARGET_EXAMS.map((e) => (
                          <SelectItem key={e} value={e}>
                            {e}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="Validity (days)" required error={errors.validityDays?.message}>
                    <Input type="number" invalid={!!errors.validityDays} {...register('validityDays')} />
                  </FormField>
                  <FormField label="Price (INR)" required error={errors.price?.message}>
                    <Input type="number" invalid={!!errors.price} {...register('price')} />
                  </FormField>
                </div>
                <FormField label="Assign Faculty">
                  <CheckboxList
                    items={faculty}
                    getId={(f) => f.id}
                    getLabel={(f) => f.name}
                    selectedIds={selectedFacultyIds}
                    onToggle={toggleFaculty}
                    emptyMessage="No faculty members available"
                  />
                </FormField>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                {editingCourse ? 'Save Changes' : 'Create Course'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete course"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}
