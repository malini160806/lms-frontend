import { useEffect, useRef, useState } from 'react'
import { MessageSquare, Pin, Send } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { EmptyState } from '@/components/common/EmptyState'
import { UserAvatar } from '@/components/common/UserAvatar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { batches } from '@/data'
import { useAuthStore } from '@/stores/useAuthStore'
import { useChatStore } from '@/stores/useChatStore'
import { formatRelativeTime } from '@/utils/format'
import type { StudentProfile } from '@/types'

export function ChatPage() {
  const currentUser = useAuthStore((s) => s.currentUser) as StudentProfile | null
  const hydrateSeed = useChatStore((s) => s.hydrateSeed)
  const messages = useChatStore((s) => s.messages)
  const sendMessage = useChatStore((s) => s.sendMessage)
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    hydrateSeed()
  }, [hydrateSeed])

  const batchId = currentUser?.batchId ?? 'batch-1'
  const batch = batches.find((b) => b.id === batchId)
  const batchMessages = messages.filter((m) => m.batchId === batchId).sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1))
  const pinned = batchMessages.find((m) => m.isPinned)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [batchMessages.length])

  function handleSend() {
    if (!draft.trim() || !currentUser) return
    sendMessage({ batchId, senderId: currentUser.id, senderName: currentUser.name, senderRole: 'student', text: draft.trim() })
    setDraft('')
  }

  return (
    <PageContainer>
      <div className="chat-shell">
        <div className="chat-batch-list">
          {batches.map((b) => (
            <button key={b.id} className="chat-batch-item" data-active={b.id === batchId ? 'true' : undefined}>
              <UserAvatar name={b.name} size="sm" />
              <div>
                <p className="activity-item-title">{b.name}</p>
                <p className="activity-item-meta">{b.studentIds.length} students</p>
              </div>
            </button>
          ))}
        </div>

        <div className="chat-panel">
          <div className="chat-panel-header">
            <div>
              <p className="card-title">{batch?.name ?? 'Batch Chat'}</p>
              <p className="card-subtitle">{batch?.studentIds.length ?? 0} students &middot; {batch?.facultyIds.length ?? 0} faculty</p>
            </div>
          </div>

          {pinned && (
            <div className="chat-pinned-banner">
              <Pin className="ui-dropdown-item-icon" />
              <span>{pinned.text}</span>
            </div>
          )}

          <div className="chat-message-list" ref={listRef}>
            {batchMessages.length === 0 ? (
              <EmptyState icon={MessageSquare} title="No messages yet" description="Start the conversation with your batch." />
            ) : (
              batchMessages.map((message) => (
                <div
                  key={message.id}
                  className="chat-message-row"
                  data-own={message.senderId === currentUser?.id ? 'true' : undefined}
                  data-role={message.senderRole}
                >
                  {message.isDeleted ? (
                    <p className="chat-message-deleted">This message was removed</p>
                  ) : (
                    <div className="chat-message-bubble">{message.text}</div>
                  )}
                  <div className="chat-message-meta">
                    <span>{message.senderName}</span>
                    <span>&middot;</span>
                    <span>{formatRelativeTime(message.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="chat-input-bar">
            <Input
              placeholder="Type a message..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button size="icon" onClick={handleSend} aria-label="Send message">
              <Send className="ui-button-icon" />
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
