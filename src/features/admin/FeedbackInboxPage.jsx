import { toast } from 'react-toastify'
import { MessageSquareWarning } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { useFeedbackStore } from '@/store/feedbackStore'
import { Button } from '@/components/ui/Button'
import { usePagination } from '@/utils/usePagination'
import { cn } from '@/utils/cn'

const STATUS_CLASS = { open: 'status-badge--warning', reviewed: 'status-badge--info', resolved: 'status-badge--success' }

export default function FeedbackInboxPage() {
  const { feedbackEntries, setStatus } = useFeedbackStore()
  const { pageItems, ...pagination } = usePagination(feedbackEntries, 10)

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={MessageSquareWarning} title="Feedback Inbox" subtitle={`${feedbackEntries.filter((f) => f.status === 'open').length} open items`} />

      <div className="card">
        {feedbackEntries.length > 0 ? (
          <>
            <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Student</th><th>Category</th><th>Rating</th><th>Message</th><th>Date</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {pageItems.map((f) => (
                  <tr key={f.id}>
                    <td>{f.student}</td>
                    <td>{f.category}</td>
                    <td>{f.rating} / 5</td>
                    <td className="admin-feedback-message">{f.message}</td>
                    <td>{new Date(f.date).toLocaleDateString()}</td>
                    <td><span className={cn('status-badge', STATUS_CLASS[f.status])}>{f.status}</span></td>
                    <td>
                      <div className="row row-gap-sm">
                        {f.status === 'open' && (
                          <Button size="sm" variant="secondary" onClick={() => { setStatus(f.id, 'reviewed'); toast.success('Marked reviewed') }}>Mark reviewed</Button>
                        )}
                        {f.status !== 'resolved' && (
                          <Button size="sm" onClick={() => { setStatus(f.id, 'resolved'); toast.success('Feedback resolved') }}>Resolve</Button>
                        )}
                      </div>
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
            <h2 className="heading-sm">No feedback yet</h2>
            <p className="text-secondary">Student feedback will show up here once submitted.</p>
          </div>
        )}
      </div>
    </div>
  )
}
