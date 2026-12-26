import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Plus, MessageCircle } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { useAdminStore } from '@/store/adminStore'
import { students } from '@/data/mock/users'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { usePagination } from '@/utils/usePagination'
import { cn } from '@/utils/cn'

export default function BatchesPage() {
  const { courses, batches, addBatch, enrollments, setEnrollment } = useAdminStore()
  const [courseFilter, setCourseFilter] = useState('All')
  const [selectedBatchId, setSelectedBatchId] = useState(batches[0]?.id)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', courseId: courses[0]?.id, startDate: '', endDate: '' })

  const filteredBatches = courseFilter === 'All' ? batches : batches.filter((b) => b.courseId === courseFilter)
  const selectedBatch = batches.find((b) => b.id === selectedBatchId)
  const roster = useMemo(
    () => students.filter((s) => s.batchId === selectedBatch?.id),
    [selectedBatch],
  )
  const { pageItems: rosterPage, ...rosterPagination } = usePagination(roster, 10)

  function createBatch() {
    addBatch(form)
    toast.success('Batch created')
    setShowForm(false)
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar title="Batches & Enrolments" subtitle="Manage cohorts and student enrolment per batch" />

      <div className="row-between row-wrap">
        <select className="select" style={{ width: 240 }} value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
          <option value="All">All courses</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <Button onClick={() => setShowForm(true)}><Plus size={16} /> Create batch</Button>
      </div>

      <div className="admin-metric-grid">
        {filteredBatches.map((b) => (
          <button key={b.id} className={cn('admin-metric-card', 'card-interactive')} style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setSelectedBatchId(b.id)}>
            <span className="text-body" style={{ fontWeight: 700 }}>{b.name}</span>
            <span className="text-secondary">{b.startDate} to {b.endDate}</span>
            <span className={cn('status-badge', b.status === 'live' ? 'status-badge--success' : 'status-badge--warning')}>{b.status}</span>
          </button>
        ))}
      </div>

      {selectedBatch && (
        <div className="card stack stack-md">
          <div className="row-between row-wrap">
            <h2 className="heading-sm">{selectedBatch.name} roster</h2>
            <div className="row row-gap-sm">
              <Link to="/app/chat" className="btn btn-secondary btn-sm"><MessageCircle size={14} /> Batch chat room</Link>
              <Button size="sm" onClick={() => toast.info('Add-student picker is a demo-only control.')}>Add student</Button>
            </div>
          </div>
          <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr><th>Student</th><th>Fee agreed</th><th>Status</th><th></th></tr>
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
            onPageChange={rosterPagination.setPage}
            onPageSizeChange={rosterPagination.setPageSize}
          />
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content stack stack-md" style={{ maxWidth: 420, margin: '15vh auto' }} onClick={(e) => e.stopPropagation()}>
            <h2 className="heading-sm">Create batch</h2>
            <FormField label="Batch name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></FormField>
            <FormField label="Course">
              <select className="select" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Start date"><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></FormField>
            <FormField label="End date"><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></FormField>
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
