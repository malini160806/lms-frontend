import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Plus, MessageCircle, Layers } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { useAdminStore } from '@/store/adminStore'
import { students } from '@/data/mock/users'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { usePagination } from '@/utils/usePagination'
import { useDismissableOverlay } from '@/utils/useDismissableOverlay'
import { cn } from '@/utils/cn'

function emptyBatchForm(courseId) {
  return { name: '', courseId: courseId ?? '', startDate: '', endDate: '' }
}

export default function BatchesPage() {
  const { courses, batches, addBatch, moveBatch, enrollments, setEnrollment } = useAdminStore()
  const [courseFilter, setCourseFilter] = useState('All')
  const [selectedBatchId, setSelectedBatchId] = useState(batches[0]?.id)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(() => emptyBatchForm(courses[0]?.id))
  const [formErrors, setFormErrors] = useState({})

  const filteredBatches = courseFilter === 'All' ? batches : batches.filter((b) => b.courseId === courseFilter)
  const selectedBatch = filteredBatches.find((b) => b.id === selectedBatchId)
  const roster = useMemo(
    () => students.filter((s) => (enrollments[s.id]?.batchId ?? s.batchId) === selectedBatch?.id),
    [selectedBatch, enrollments],
  )
  const { pageItems: rosterPage, setPage: setRosterPage, ...rosterPagination } = usePagination(roster, 10)
  const formDialogRef = useDismissableOverlay(showForm, () => setShowForm(false))

  // A course switch can filter the previously-selected batch out of view -
  // never leave its roster showing underneath a grid that no longer lists it.
  function handleCourseFilterChange(value) {
    setCourseFilter(value)
    const nextBatches = value === 'All' ? batches : batches.filter((b) => b.courseId === value)
    if (!nextBatches.some((b) => b.id === selectedBatchId)) {
      setSelectedBatchId(nextBatches[0]?.id)
    }
  }

  // Switching to a different batch's roster should always start from its
  // first page rather than keeping whatever page the previous batch was on.
  useEffect(() => {
    setRosterPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBatchId])

  function openCreateForm() {
    setForm(emptyBatchForm(courseFilter !== 'All' ? courseFilter : courses[0]?.id))
    setFormErrors({})
    setShowForm(true)
  }

  function validateForm() {
    const errors = {}
    if (!form.name.trim()) errors.name = 'Batch name is required.'
    if (!form.startDate) errors.startDate = 'Start date is required.'
    if (!form.endDate) errors.endDate = 'End date is required.'
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      errors.endDate = 'End date must be on or after the start date.'
    }
    return errors
  }

  function createBatch() {
    const errors = validateForm()
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    addBatch({ ...form, name: form.name.trim() })
    const created = useAdminStore.getState().batches.at(-1)
    toast.success('Batch created')
    setShowForm(false)
    setCourseFilter(form.courseId)
    setSelectedBatchId(created?.id)
  }

  function handleMoveBatch(studentId, newBatchId) {
    moveBatch(studentId, newBatchId)
    const target = batches.find((b) => b.id === newBatchId)
    toast.success(target ? `Moved to ${target.name}` : 'Batch updated')
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={Layers} title="Batches & Enrolments" subtitle="Manage cohorts and student enrolment per batch" />

      <div className="row-between row-wrap">
        <select className="select admin-batches-filter" value={courseFilter} onChange={(e) => handleCourseFilterChange(e.target.value)}>
          <option value="All">All courses</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <Button onClick={openCreateForm}><Plus size={16} /> Create batch</Button>
      </div>

      {filteredBatches.length > 0 ? (
        <div className="admin-metric-grid">
          {filteredBatches.map((b) => (
            <button
              key={b.id}
              className={cn('admin-metric-card', 'card-interactive', 'admin-batch-card', b.id === selectedBatchId && 'is-active')}
              onClick={() => setSelectedBatchId(b.id)}
            >
              <span className="text-body admin-batch-card__name">{b.name}</span>
              <span className="text-secondary">{b.startDate} to {b.endDate}</span>
              <span className={cn('status-badge', b.status === 'live' ? 'status-badge--success' : 'status-badge--warning')}>{b.status}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2 className="heading-sm">No batches for this course yet</h2>
          <p className="text-secondary">Create a batch to start enrolling students.</p>
        </div>
      )}

      {selectedBatch && (
        <div className="card stack stack-md">
          <div className="row-between row-wrap">
            <h2 className="heading-sm">{selectedBatch.name} roster</h2>
            <div className="row row-gap-sm">
              <Link to="/app/chat" className="btn btn-secondary btn-sm"><MessageCircle size={14} /> Batch chat room</Link>
              <Button size="sm" onClick={() => toast.info('Add-student picker is a demo-only control.')}>Add student</Button>
            </div>
          </div>
          {roster.length > 0 ? (
            <>
              <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Student</th><th>Fee agreed</th><th>Status</th><th>Batch</th><th></th></tr>
                </thead>
                <tbody>
                  {rosterPage.map((s) => {
                    const enrollment = enrollments[s.id] ?? { feeAgreed: true, dropped: false }
                    return (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>
                          <input type="checkbox" checked={enrollment.feeAgreed} onChange={(e) => setEnrollment(s.id, { feeAgreed: e.target.checked })} />
                        </td>
                        <td>
                          <span className={cn('status-badge', enrollment.dropped ? 'status-badge--danger' : 'status-badge--success')}>
                            {enrollment.dropped ? 'Dropped' : 'Active'}
                          </span>
                        </td>
                        <td>
                          <select
                            className="select select-sm"
                            value={selectedBatch.id}
                            onChange={(e) => handleMoveBatch(s.id, e.target.value)}
                            aria-label={`Move ${s.name} to a different batch`}
                          >
                            {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                          </select>
                        </td>
                        <td>
                          <button className="btn btn-secondary btn-sm" onClick={() => setEnrollment(s.id, { dropped: !enrollment.dropped })}>
                            {enrollment.dropped ? 'Reinstate' : 'Mark dropped'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              </div>
              <Pagination
                {...rosterPagination}
                onPageChange={setRosterPage}
                onPageSizeChange={rosterPagination.setPageSize}
              />
            </>
          ) : (
            <div className="empty-state">
              <h2 className="heading-sm">No students enrolled yet</h2>
              <p className="text-secondary">Add students to this batch to build its roster.</p>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div
            ref={formDialogRef}
            className="modal-content modal-content--md stack stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-batch-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="create-batch-title" className="heading-sm">Create batch</h2>
            <FormField label="Batch name" error={formErrors.name}>
              <Input hasError={!!formErrors.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </FormField>
            <FormField label="Course">
              <select className="select" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Start date" error={formErrors.startDate}>
              <Input type="date" hasError={!!formErrors.startDate} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </FormField>
            <FormField label="End date" error={formErrors.endDate}>
              <Input type="date" hasError={!!formErrors.endDate} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </FormField>
            <div className="row row-gap-md row-end">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={createBatch}>Create</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
