import { useState } from 'react'
import { toast } from 'react-toastify'
import { Plus, Copy, Trash2 } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { useAdminStore } from '@/store/adminStore'
import { subjects } from '@/data/mock/subjects'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { cn } from '@/utils/cn'

const EMPTY_FORM = { name: '', slug: '', description: '', amountPerPerson: '', subjectIds: [] }

export default function CourseManagementPage() {
  const { courses, addCourse, updateCourse, deleteCourse, toggleCourseStatus, duplicateCourse } = useAdminStore()
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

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
      <AdminTopbar title="Courses" subtitle="Manage platform courses, pricing and subject assignment" />

      <div className="row-end">
        <Button onClick={openCreate}><Plus size={16} /> Create course</Button>
      </div>

      <div className="admin-metric-grid">
        {courses.map((c) => (
          <div key={c.id} className="admin-metric-card">
            <div className="row-between">
              <span className="text-body" style={{ fontWeight: 700 }}>{c.name}</span>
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
              <button className="btn btn-icon btn-ghost" onClick={() => { deleteCourse(c.id); toast.success('Course deleted') }}><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content stack stack-md" style={{ maxWidth: 520, margin: '8vh auto', maxHeight: '84vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <h2 className="heading-sm">{editingId ? 'Edit course' : 'Create course'}</h2>
            <FormField label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
            <FormField label="Slug"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></FormField>
            <FormField label="Description"><textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></FormField>
            <FormField label="Amount per person (₹)"><Input type="number" value={form.amountPerPerson} onChange={(e) => setForm({ ...form, amountPerPerson: Number(e.target.value) })} /></FormField>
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
    </div>
  )
}
