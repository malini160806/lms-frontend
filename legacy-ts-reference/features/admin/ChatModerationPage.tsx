import { useEffect, useState } from 'react'
import { Flag, MessageSquare, Pin, PinOff, Trash2, UserX, Volume2, VolumeX } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { UserAvatar } from '@/components/common/UserAvatar'
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useChatStore } from '@/stores/useChatStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { formatRelativeTime } from '@/utils/format'
import { toast } from '@/utils/toast'
import type { FacultyProfile } from '@/types'

export function ChatModerationPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const isFaculty = currentUser?.role === 'faculty'
  const facultyBatchIds = isFaculty ? (currentUser as FacultyProfile).assignedBatchIds : null

  const batches = useAdminCatalogStore((s) => s.batches).filter((b) => !facultyBatchIds || facultyBatchIds.includes(b.id))
  const users = useUserAdminStore((s) => s.users)
  const messages = useChatStore((s) => s.messages)
  const hydrateSeed = useChatStore((s) => s.hydrateSeed)
  const deleteMessage = useChatStore((s) => s.deleteMessage)
  const pinMessage = useChatStore((s) => s.pinMessage)
  const flagMessage = useChatStore((s) => s.flagMessage)
  const toggleMute = useChatStore((s) => s.toggleMute)
  const mutedStudentIds = useChatStore((s) => s.mutedStudentIds)

  const [batchId, setBatchId] = useState(batches[0]?.id ?? '')
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  useEffect(() => {
    hydrateSeed()
  }, [hydrateSeed])

  const batch = batches.find((b) => b.id === batchId)
  const batchMessages = messages.filter((m) => m.batchId === batchId).sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1))
  const flaggedMessages = batchMessages.filter((m) => m.isFlagged && !m.isDeleted)
  const batchStudentIds = batch?.studentIds ?? []

  function confirmDelete() {
    if (!deleteTarget) return
    deleteMessage(deleteTarget)
    toast.success('Message removed')
    setDeleteTarget(null)
  }

  function handleMute(studentId: string, studentName: string) {
    toggleMute(studentId)
    toast.success(mutedStudentIds.includes(studentId) ? `${studentName} unmuted` : `${studentName} muted from batch chat`)
  }

  return (
    <PageContainer>
      <PageHeader title="Chat Moderation" description="Review flagged messages and moderate batch conversations." />

      <div className="chat-shell">
        <div className="chat-batch-list">
          {batches.map((b) => (
            <button key={b.id} className="chat-batch-item" data-active={b.id === batchId ? 'true' : undefined} onClick={() => setBatchId(b.id)}>
              <UserAvatar name={b.name} size="sm" />
              <div>
                <p className="activity-item-title">{b.name}</p>
                <p className="activity-item-meta">{b.studentIds.length} students</p>
              </div>
            </button>
          ))}
        </div>

        <div className="chat-panel">
          {!batch ? (
            <EmptyState icon={MessageSquare} title="No batches available" />
          ) : (
            <>
              <div className="chat-panel-header">
                <div>
                  <p className="card-title">{batch.name}</p>
                  <p className="card-subtitle">{flaggedMessages.length} flagged messages</p>
                </div>
              </div>

              <Tabs defaultValue="all">
                <TabsList>
                  <TabsTrigger value="all">All Messages</TabsTrigger>
                  <TabsTrigger value="flagged">Flagged ({flaggedMessages.length})</TabsTrigger>
                  <TabsTrigger value="students">Students ({batchStudentIds.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="all">
                  <div className="chat-message-list">
                    {batchMessages.length === 0 ? (
                      <EmptyState icon={MessageSquare} title="No messages yet" />
                    ) : (
                      batchMessages.map((message) => (
                        <div key={message.id} className="chat-message-row" data-role={message.senderRole}>
                          {message.isDeleted ? (
                            <p className="chat-message-deleted">This message was removed</p>
                          ) : (
                            <div className="chat-message-bubble">{message.text}</div>
                          )}
                          <div className="chat-message-meta">
                            <span>{message.senderName}</span>
                            <span>&middot;</span>
                            <span>{formatRelativeTime(message.createdAt)}</span>
                            {!message.isDeleted && (
                              <span className="ui-table-actions">
                                <Button variant="ghost" size="icon" onClick={() => pinMessage(message.id, !message.isPinned)} aria-label="Pin message">
                                  {message.isPinned ? <PinOff className="ui-button-icon" /> : <Pin className="ui-button-icon" />}
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => flagMessage(message.id, !message.isFlagged)} aria-label="Flag message">
                                  <Flag className="ui-button-icon" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(message.id)} aria-label="Delete message">
                                  <Trash2 className="ui-button-icon" />
                                </Button>
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="flagged">
                  <div className="chat-message-list">
                    {flaggedMessages.length === 0 ? (
                      <EmptyState icon={Flag} title="No flagged messages" />
                    ) : (
                      flaggedMessages.map((message) => (
                        <div key={message.id} className="chat-message-row" data-role={message.senderRole}>
                          <div className="chat-message-bubble">{message.text}</div>
                          <div className="chat-message-meta">
                            <span>{message.senderName}</span>
                            <span>&middot;</span>
                            <span>{formatRelativeTime(message.createdAt)}</span>
                            <span className="ui-table-actions">
                              <Button variant="ghost" size="icon" onClick={() => flagMessage(message.id, false)} aria-label="Clear flag">
                                <Flag className="ui-button-icon" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(message.id)} aria-label="Delete message">
                                <Trash2 className="ui-button-icon" />
                              </Button>
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="students">
                  <div className="form-section">
                    {batchStudentIds.map((studentId) => {
                      const student = users.find((u) => u.id === studentId)
                      const muted = mutedStudentIds.includes(studentId)
                      if (!student) return null
                      return (
                        <div className="activity-item" key={studentId}>
                          <UserAvatar name={student.name} size="sm" />
                          <div>
                            <p className="activity-item-title">{student.name}</p>
                            <p className="activity-item-meta">{muted ? 'Muted from batch chat' : student.email}</p>
                          </div>
                          <Button variant={muted ? 'secondary' : 'outline'} size="sm" onClick={() => handleMute(studentId, student.name)}>
                            {muted ? (
                              <>
                                <Volume2 className="ui-button-icon" /> Unmute
                              </>
                            ) : (
                              <>
                                <VolumeX className="ui-button-icon" /> Mute
                              </>
                            )}
                          </Button>
                        </div>
                      )
                    })}
                    {batchStudentIds.length === 0 && <EmptyState icon={UserX} title="No students in this batch" />}
                  </div>
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </div>

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete message"
        description="Are you sure you want to remove this message from the batch chat?"
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}
