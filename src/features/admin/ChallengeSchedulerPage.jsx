import { useState } from 'react'
import { toast } from 'react-toastify'
import { Plus, Bell, Square } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { useChallengeAdminStore } from '@/store/challengeAdminStore'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { usePagination } from '@/utils/usePagination'
import { cn } from '@/utils/cn'

const STATUS_CLASS = { live: 'status-badge--success', scheduled: 'status-badge--info', closed: 'status-badge--neutral' }

export default function ChallengeSchedulerPage() {
  const { schedule, addChallenge, closeEarly } = useChallengeAdminStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ date: '', title: '', maxAttempts: 2, startTime: '00:00', expiryTime: '23:59' })
  const { pageItems, ...pagination } = usePagination(schedule, 10)

  function create() {
    addChallenge(form)
    toast.success('Daily challenge scheduled and students notified')
    setShowForm(false)
    setForm({ date: '', title: '', maxAttempts: 2, startTime: '00:00', expiryTime: '23:59' })
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar title="Daily Challenge Scheduler" subtitle="Plan and publish upcoming daily challenges" />

      <div className="row-end">
        <Button onClick={() => setShowForm(true)}><Plus size={16} /> Create challenge</Button>
      </div>

      <div className="card">
        <div className="table-scroll">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Title</th><th>Max attempts</th><th>Window</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {pageItems.map((s) => (
              <tr key={s.id}>
                <td>{s.date}</td>
                <td>{s.title}</td>
                <td>{s.maxAttempts}</td>
                <td>{s.startTime} - {s.expiryTime}</td>
                <td><span className={cn('status-badge', STATUS_CLASS[s.status])}>{s.status}</span></td>
                <td>
                  {s.status !== 'closed' && (
                    <button className="btn btn-secondary btn-sm" onClick={() => { closeEarly(s.id); toast.success('Challenge closed early') }}>
                      <Square size={14} /> Close early
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <Pagination {...pagination} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content stack stack-md" style={{ maxWidth: 420, margin: '10vh auto' }} onClick={(e) => e.stopPropagation()}>
            <h2 className="heading-sm">Create daily challenge</h2>
            <FormField label="Date"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></FormField>
            <FormField label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></FormField>
            <FormField label="Max attempts"><Input type="number" value={form.maxAttempts} onChange={(e) => setForm({ ...form, maxAttempts: Number(e.target.value) })} /></FormField>
            <div className="onboarding-grid-2">
              <FormField label="Start time"><Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></FormField>
              <FormField label="Expiry time"><Input type="time" value={form.expiryTime} onChange={(e) => setForm({ ...form, expiryTime: e.target.value })} /></FormField>
            </div>
            <div className="row row-gap-md row-end">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={create}><Bell size={14} /> Publish &amp; notify</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
