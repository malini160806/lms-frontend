import { useState } from 'react'
import { Layers, Megaphone, Users } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { UserAvatar } from '@/components/common/UserAvatar'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useChatStore } from '@/stores/useChatStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { toast } from '@/utils/toast'
import type { FacultyProfile } from '@/types'

export function FacultyBatchesPage() {
  const currentUser = useAuthStore((s) => s.currentUser) as FacultyProfile | null
  const courses = useAdminCatalogStore((s) => s.courses)
  const batches = useAdminCatalogStore((s) => s.batches).filter((b) => currentUser?.assignedBatchIds.includes(b.id))
  const users = useUserAdminStore((s) => s.users)
  const sendMessage = useChatStore((s) => s.sendMessage)
  const pinMessage = useChatStore((s) => s.pinMessage)

  const [announcements, setAnnouncements] = useState<Record<string, string>>({})

  function sendAnnouncement(batchId: string) {
    const text = announcements[batchId]
    if (!text?.trim() || !currentUser) return
    sendMessage({ batchId, senderId: currentUser.id, senderName: currentUser.name, senderRole: 'faculty', text: text.trim() })
    const messages = useChatStore.getState().messages.filter((m) => m.batchId === batchId)
    const latest = messages[messages.length - 1]
    if (latest) pinMessage(latest.id, true)
    toast.success('Announcement posted and pinned to batch chat')
    setAnnouncements((a) => ({ ...a, [batchId]: '' }))
  }

  return (
    <PageContainer>
      <PageHeader title="My Batches" description="View enrolled students and send announcements to your batches." />

      {batches.length === 0 ? (
        <EmptyState icon={Layers} title="No batches assigned" />
      ) : (
        <div className="syllabus-tree">
          {batches.map((batch) => {
            const course = courses.find((c) => c.id === batch.courseId)
            const batchStudents = users.filter((u) => batch.studentIds.includes(u.id))
            return (
              <div className="syllabus-subject-item" key={batch.id}>
                <Accordion type="single" collapsible>
                  <AccordionItem value={batch.id}>
                    <AccordionTrigger className="syllabus-subject-header">
                      <span className="syllabus-subject-title-row">
                        <span className="syllabus-subject-icon-wrap">
                          <Users className="ui-button-icon" />
                        </span>
                        <span>
                          <p className="card-title">{batch.name}</p>
                          <p className="card-subtitle">
                            {course?.title} &middot; {batchStudents.length} / {batch.capacity} students
                          </p>
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="form-section">
                        <div className="form-section">
                          {batchStudents.map((student) => (
                            <div className="activity-item" key={student.id}>
                              <UserAvatar name={student.name} size="sm" />
                              <div>
                                <p className="activity-item-title">{student.name}</p>
                                <p className="activity-item-meta">{student.email}</p>
                              </div>
                            </div>
                          ))}
                          {batchStudents.length === 0 && <p className="card-subtitle">No students enrolled yet.</p>}
                        </div>
                        <div className="form-field">
                          <Textarea
                            placeholder="Write an announcement for this batch..."
                            value={announcements[batch.id] ?? ''}
                            onChange={(e) => setAnnouncements((a) => ({ ...a, [batch.id]: e.target.value }))}
                          />
                          <div className="card-footer">
                            <Button size="sm" onClick={() => sendAnnouncement(batch.id)} disabled={!announcements[batch.id]?.trim()}>
                              <Megaphone className="ui-button-icon" /> Post Announcement
                            </Button>
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}
