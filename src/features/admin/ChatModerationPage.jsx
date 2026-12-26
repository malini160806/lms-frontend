import { useState } from 'react'
import { toast } from 'react-toastify'
import { Trash2, UserX, CheckCircle2 } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { useChatStore } from '@/store/chatStore'
import { Button } from '@/components/ui/Button'
import { usePagination } from '@/utils/usePagination'

export default function ChatModerationPage() {
  const { messages, reports, removeMessage, removeMember, resolveReport } = useChatStore()
  const [confirmAction, setConfirmAction] = useState(null) // { type: 'message'|'member', id, label }
  const { pageItems, ...pagination } = usePagination(reports, 10)

  function runConfirmed() {
    if (confirmAction.type === 'message') removeMessage(confirmAction.id)
    if (confirmAction.type === 'member') removeMember(confirmAction.id)
    toast.success(confirmAction.type === 'message' ? 'Message removed' : 'Member removed from batch')
    setConfirmAction(null)
  }

  const openReports = reports.filter((r) => !r.resolved)

  return (
    <div className="stack stack-lg">
      <AdminTopbar title="Chat Moderation" subtitle={`${openReports.length} open reports`} />

      <div className="card">
        <div className="table-scroll">
        <table className="data-table">
          <thead><tr><th>Reported by</th><th>Message</th><th>Reason</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {pageItems.map((r) => {
              const message = messages.find((m) => m.id === r.messageId)
              return (
                <tr key={r.id}>
                  <td>{r.reportedBy}</td>
                  <td style={{ maxWidth: 320 }}>{message ? message.text : '(message already removed)'}</td>
                  <td>{r.reason}</td>
                  <td>
                    <span className={`status-badge ${r.resolved ? 'status-badge--success' : 'status-badge--warning'}`}>
                      {r.resolved ? 'Resolved' : 'Open'}
                    </span>
                  </td>
                  <td>
                    <div className="row row-gap-sm">
                      {message && (
                        <button className="btn btn-icon btn-ghost" onClick={() => setConfirmAction({ type: 'message', id: message.id, label: 'Remove this message?' })}>
                          <Trash2 size={16} />
                        </button>
                      )}
                      <button className="btn btn-icon btn-ghost" onClick={() => setConfirmAction({ type: 'member', id: message?.senderId, label: `Remove ${message?.senderName} from the batch?` })}>
                        <UserX size={16} />
                      </button>
                      {!r.resolved && (
                        <button className="btn btn-secondary btn-sm" onClick={() => { resolveReport(r.id); toast.success('Report resolved') }}>
                          <CheckCircle2 size={14} /> Resolve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        </div>
        <Pagination {...pagination} onPageChange={pagination.setPage} onPageSizeChange={pagination.setPageSize} />
      </div>

      {confirmAction && (
        <div className="modal-overlay" onClick={() => setConfirmAction(null)}>
          <div className="modal-content stack stack-md" style={{ maxWidth: 400, margin: '15vh auto' }} onClick={(e) => e.stopPropagation()}>
            <h3 className="heading-sm">{confirmAction.label}</h3>
            <p className="text-secondary">This action cannot be undone.</p>
            <div className="row row-gap-md row-end">
              <Button variant="secondary" onClick={() => setConfirmAction(null)}>Cancel</Button>
              <Button variant="danger" onClick={runConfirmed}>Confirm</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
