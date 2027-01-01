import { useState } from 'react'
import { toast } from 'react-toastify'
import { Plus, Bell, Square, Zap } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useChallengeAdminStore } from '@/store/challengeAdminStore'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { usePagination } from '@/utils/usePagination'
import { useDismissableOverlay } from '@/utils/useDismissableOverlay'
import { cn } from '@/utils/cn'

const STATUS_CLASS = { live: 'status-badge--success', scheduled: 'status-badge--info', closed: 'status-badge--neutral' }

function emptyChallengeForm() {
  return { date: '', title: '', maxAttempts: 2, startTime: '00:00', expiryTime: '23:59' }
}

export default function ChallengeSchedulerPage() {
  const { schedule, addChallenge, closeEarly } = useChallengeAdminStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyChallengeForm)
  const [formErrors, setFormErrors] = useState({})
  const [closeTargetId, setCloseTargetId] = useState(null)
  const { pageItems, ...pagination } = usePagination(schedule, 10)
  const formDialogRef = useDismissableOverlay(showForm, () => setShowForm(false))

  function openCreateForm() {
    setForm(emptyChallengeForm())
    setFormErrors({})
    setShowForm(true)
  }

  function validate() {
    const errors = {}
    if (!form.date) errors.date = 'Date is required.'
    if (!form.title.trim()) errors.title = 'Title is required.'
    if (!form.maxAttempts || form.maxAttempts < 1) errors.maxAttempts = 'Must allow at least 1 attempt.'
    if (form.startTime && form.expiryTime && form.expiryTime <= form.startTime) {
      errors.expiryTime = 'Expiry time must be after the start time.'
    }
    return errors
  }

  function create() {
    const errors = validate()
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return
    addChallenge({ ...form, title: form.title.trim() })
    toast.success('Daily challenge scheduled and students notified')
    setShowForm(false)
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={Zap} title="Daily Challenge Scheduler" subtitle="Plan and publish upcoming daily challenges" />

      <div className="row-end">
        <Button onClick={openCreateForm}><Plus size={16} /> Create challenge</Button>
      </div>

      <div className="card">
        {schedule.length > 0 ? (
          <>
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
                        <button className="btn btn-secondary btn-sm" onClick={() => setCloseTargetId(s.id)}>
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
          </>
        ) : (
          <div className="empty-state">
            <h2 className="heading-sm">No challenges scheduled yet</h2>
            <p className="text-secondary">Create one to publish it to students.</p>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!closeTargetId}
        title="Close this challenge early?"
        description="Students will no longer be able to attempt it. This cannot be undone."
        confirmLabel="Close early"
        onCancel={() => setCloseTargetId(null)}
        onConfirm={() => {
          closeEarly(closeTargetId)
          toast.success('Challenge closed early')
          setCloseTargetId(null)
        }}
      />

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div
            ref={formDialogRef}
            className="modal-content modal-content--md stack stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-challenge-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="create-challenge-title" className="heading-sm">Create daily challenge</h2>
            <FormField label="Date" error={formErrors.date}>
              <Input type="date" hasError={!!formErrors.date} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </FormField>
            <FormField label="Title" error={formErrors.title}>
              <Input hasError={!!formErrors.title} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </FormField>
            <FormField label="Max attempts" error={formErrors.maxAttempts}>
              <Input
                type="number"
                min={1}
                hasError={!!formErrors.maxAttempts}
                value={form.maxAttempts}
                onChange={(e) => setForm({ ...form, maxAttempts: e.target.value === '' ? '' : Number(e.target.value) })}
              />
            </FormField>
            <div className="onboarding-grid-2">
              <FormField label="Start time"><Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></FormField>
              <FormField label="Expiry time" error={formErrors.expiryTime}>
                <Input type="time" hasError={!!formErrors.expiryTime} value={form.expiryTime} onChange={(e) => setForm({ ...form, expiryTime: e.target.value })} />
              </FormField>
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
