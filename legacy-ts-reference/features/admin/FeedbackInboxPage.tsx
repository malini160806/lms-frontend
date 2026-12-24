import { useMemo, useState } from 'react'
import { Flag, Send } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuthStore } from '@/stores/useAuthStore'
import { useFeedbackStore } from '@/stores/useFeedbackStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { formatDate } from '@/utils/format'
import { toast } from '@/utils/toast'
import type { FeedbackItem } from '@/types'

export function FeedbackInboxPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const isFaculty = currentUser?.role === 'faculty'
  const items = useFeedbackStore((s) => s.items)
  const respondToFeedback = useFeedbackStore((s) => s.respondToFeedback)
  const updateStatus = useFeedbackStore((s) => s.updateStatus)
  const users = useUserAdminStore((s) => s.users)
  const faculty = users.filter((u) => u.role === 'faculty')

  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [responses, setResponses] = useState<Record<string, string>>({})

  const scopedItems = isFaculty ? items.filter((f) => !f.assignedFacultyId || f.assignedFacultyId === currentUser?.id) : items

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'incorrect-answer', label: 'Incorrect Answer' },
    { value: 'incorrect-solution', label: 'Incorrect Solution' },
    { value: 'missing-content', label: 'Missing Content' },
    { value: 'technical-issue', label: 'Technical Issue' },
    { value: 'general', label: 'General' },
  ]
  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'open', label: 'Open' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'rejected', label: 'Rejected' },
  ]

  const filteredItems = useMemo(
    () =>
      scopedItems
        .filter((f) => categoryFilter === 'all' || f.category === categoryFilter)
        .filter((f) => statusFilter === 'all' || f.status === statusFilter)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [scopedItems, categoryFilter, statusFilter],
  )

  function sendResponse(item: FeedbackItem) {
    const text = responses[item.id]
    if (!text?.trim()) return
    respondToFeedback(item.id, text, isFaculty ? currentUser?.id : item.assignedFacultyId)
    toast.success('Response sent to student')
    setResponses((r) => ({ ...r, [item.id]: '' }))
  }

  function assignFaculty(item: FeedbackItem, facultyId: string) {
    updateStatus(item.id, item.status === 'open' ? 'in-progress' : item.status)
    respondToFeedback(item.id, item.response ?? '', facultyId)
  }

  return (
    <PageContainer>
      <PageHeader title="Feedback Inbox" description="Respond to student-reported issues and support requests." />

      <div className="management-toolbar">
        <div className="management-toolbar-filters">
          <FilterDropdown label="Category" options={categoryOptions} value={categoryFilter} onChange={setCategoryFilter} />
          <FilterDropdown label="Status" options={statusOptions} value={statusFilter} onChange={setStatusFilter} />
        </div>

        {filteredItems.length === 0 ? (
          <EmptyState icon={Flag} title="No feedback found" description="Try adjusting your filters." />
        ) : (
          <div className="form-section">
            {filteredItems.map((item) => (
              <div className="feedback-item-card" key={item.id}>
                <div className="card-header">
                  <div>
                    <p className="card-title">{item.subject}</p>
                    <p className="card-subtitle">
                      {item.studentName} &middot; {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <div className="ui-table-actions">
                    <Badge tone={item.priority === 'high' ? 'danger' : item.priority === 'medium' ? 'warning' : 'default'}>
                      {item.priority} priority
                    </Badge>
                    <StatusBadge status={item.status} />
                  </div>
                </div>
                <p className="text-body">{item.message}</p>
                {item.response && (
                  <div className="feedback-response-box">
                    <strong>Response:</strong> {item.response}
                  </div>
                )}
                {!isFaculty && (
                  <Select value={item.assignedFacultyId ?? ''} onValueChange={(v) => assignFaculty(item, v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Assign to faculty" />
                    </SelectTrigger>
                    <SelectContent>
                      {faculty.map((f) => (
                        <SelectItem key={f.id} value={f.id}>
                          {f.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {item.status !== 'resolved' && item.status !== 'rejected' && (
                  <>
                    <Textarea
                      placeholder="Write a response..."
                      value={responses[item.id] ?? ''}
                      onChange={(e) => setResponses((r) => ({ ...r, [item.id]: e.target.value }))}
                    />
                    <div className="card-footer">
                      <Button variant="ghost" size="sm" onClick={() => updateStatus(item.id, 'rejected')}>
                        Reject
                      </Button>
                      <Button size="sm" onClick={() => sendResponse(item)} disabled={!responses[item.id]?.trim()}>
                        <Send className="ui-button-icon" /> Send &amp; Resolve
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  )
}
