import { useState } from 'react'
import { toast } from 'react-toastify'
import { Plus, Copy, Trash2, BookOpen } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAdminStore } from '@/store/adminStore'
import { subjects } from '@/data/mock/subjects'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { useDismissableOverlay } from '@/utils/useDismissableOverlay'
import { cn } from '@/utils/cn'

const EMPTY_FORM = { name: '', slug: '', description: '', amountPerPerson: '', subjectIds: [] }

export default function CourseManagementPage() {
  const { courses, addCourse, updateCourse, deleteCourse, toggleCourseStatus, duplicateCourse } = useAdminStore()
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const pendingDeleteCourse = courses.find((c) => c.id === pendingDeleteId)
  const formDialogRef = useDismissableOverlay(showForm, () => setShowForm(false))

  function openCreate() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }
  function openEdit(course) {
    setEditingId(course.id)
    setForm({ name: course.name, slug: course.slug, description: course.description, amountPerPerson: course.amountPerPerson, subjectIds: course.subjectIds })
    setShowForm(true)
  }
  function toggleSubject(id) {
    setForm((f) => ({ ...f, subjectIds: f.subjectIds.includes(id) ? f.subjectIds.filter((s) => s !== id) : [...f.subjectIds, id] }))
  }
  function save() {
    if (editingId) {
      updateCourse(editingId, form)
      toast.success('Course updated')
    } else {
      addCourse({ ...form, status: 'Draft' })
      toast.success('Course created')
    }
    setShowForm(false)
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={BookOpen} title="Courses" subtitle="Manage platform courses, pricing and subject assignment" />

      <div className="row-end">
        <Button onClick={openCreate}><Plus size={16} /> Create course</Button>
      </div>

      <div className="admin-metric-grid">
        {courses.map((c) => (
          <div key={c.id} className="admin-metric-card">
            <div className="row-between">
              <span className="text-body text-strong">{c.name}</span>
              <span className={cn('status-badge', c.status === 'Published' ? 'status-badge--success' : 'status-badge--neutral')}>{c.status}</span>
            </div>
            <span className="text-secondary">{c.description}</span>
            <span className="text-secondary">₹{c.amountPerPerson} per person · {c.subjectIds.length} subjects</span>
            <div className="row row-gap-sm row-wrap">
              <Button variant="secondary" size="sm" onClick={() => openEdit(c)}>Edit</Button>
              <Button variant="secondary" size="sm" onClick={() => toggleCourseStatus(c.id)}>
                {c.status === 'Published' ? 'Unpublish' : 'Publish'}
              </Button>
              <button className="btn btn-icon btn-ghost" onClick={() => duplicateCourse(c.id)}><Copy size={16} /></button>
              <button className="btn btn-icon btn-ghost" onClick={() => setPendingDeleteId(c.id)}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div
            ref={formDialogRef}
            className="modal-content modal-content--lg stack stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-form-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="course-form-title" className="heading-sm">{editingId ? 'Edit course' : 'Create course'}</h2>
            <FormField label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
            <FormField label="Slug"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></FormField>
            <FormField label="Description"><textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></FormField>
            <FormField label="Amount per person (₹)">
              <Input
                type="number"
                value={form.amountPerPerson}
                onChange={(e) => setForm({ ...form, amountPerPerson: e.target.value === '' ? '' : Number(e.target.value) })}
              />
            </FormField>
            <FormField label="Assigned subjects">
              <div className="row row-gap-sm row-wrap">
                {subjects.map((s) => (
                  <button key={s.id} type="button" className={cn('chip', form.subjectIds.includes(s.id) && 'is-selected')} onClick={() => toggleSubject(s.id)}>
                    {s.name}
                  </button>
                ))}
              </div>
            </FormField>
            <div className="row row-gap-md row-end">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={save}>Save</Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDeleteId}
        title="Delete this course?"
        description={pendingDeleteCourse ? `"${pendingDeleteCourse.name}" and its subject assignments will be removed. This cannot be undone.` : undefined}
        confirmLabel="Delete course"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          deleteCourse(pendingDeleteId)
          toast.success('Course deleted')
          setPendingDeleteId(null)
        }}
      />
    </div>
  )
}
