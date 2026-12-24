import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { Send, Paperclip, Pin, Users, VolumeX, Volume2, Flag, X } from 'lucide-react'
import { batchMembers, pinnedAnnouncement } from '@/data/mock/messages'
import { useChatStore } from '@/store/chatStore'
import { useAuthStore } from '@/store/authStore'
import { getBatchById } from '@/data/mock/courses'
import { Avatar } from '@/components/common/Avatar'
import { cn } from '@/utils/cn'

function formatDate(dateStr) {
  const d = new Date(dateStr)
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  if (dateStr === today) return 'Today'
  if (dateStr === yesterday) return 'Yesterday'
  return d.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })
}

export default function ChatPage() {
  const user = useAuthStore((s) => s.user)
  const batch = getBatchById(user?.batchId)
  const { messages, sendMessage, toggleMute, isMuted } = useChatStore()
  const [draft, setDraft] = useState('')
  const [showMembers, setShowMembers] = useState(false)
  const messagesRef = useRef(null)

  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight
  }, [messages.length])

  const groups = useMemo(() => {
    const byDate = {}
    messages.forEach((m) => {
      byDate[m.date] = byDate[m.date] ?? []
      byDate[m.date].push(m)
    })
    return Object.entries(byDate)
  }, [messages])

  function handleSend() {
    if (!draft.trim()) return
    sendMessage(user.id, user.name, draft.trim())
    setDraft('')
  }

  const memberList = (
    <div className="stack stack-sm">
      <span className="text-caption">{batchMembers.length} members</span>
      {batchMembers.map((m) => (
        <div key={m.id} className="row-between">
          <div className="row row-gap-sm">
            <Avatar name={m.name} size="sm" />
            <div>
              <div className="text-body">{m.name}</div>
              {m.online && <div className="text-secondary" style={{ color: 'var(--color-success)' }}>Online</div>}
            </div>
          </div>
          <button className="btn btn-icon btn-ghost" onClick={() => toggleMute(m.id)} aria-label="Mute">
            {isMuted(m.id) ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      ))}
    </div>
  )

  return (
    <div className="chat-layout">
      <div className="card chat-layout__members laptop-only">{memberList}</div>

      <div className="card chat-layout__conversation chat-card stack">
        <div className="chat-header row-between">
          <div>
            <span className="text-caption mobile-only">{batchMembers.length} members · 1 room per batch</span>
            <h1 className="heading-sm">{batch?.name} Chat</h1>
            <span className="text-secondary laptop-only">{batchMembers.length} members · {batchMembers.filter((m) => m.online).length} online</span>
          </div>
          <div className="row row-gap-sm">
            <button className="btn btn-icon btn-secondary mobile-only" aria-label="Mute notifications">
              <VolumeX size={18} />
            </button>
            <button className="btn btn-icon btn-secondary mobile-only" aria-label="Members" onClick={() => setShowMembers(true)}>
              <Users size={18} />
            </button>
            <button className="btn btn-icon btn-ghost laptop-only" onClick={() => setShowMembers(true)}>
              <Users size={20} />
            </button>
          </div>
        </div>

        <div className="chat-body stack">
          <div className="chat-pinned row row-gap-sm">
            <Pin size={16} className="text-primary" style={{ flexShrink: 0 }} />
            <div>
              <span className="text-body" style={{ fontWeight: 700 }}>{pinnedAnnouncement.author}</span>
              <p className="text-secondary">{pinnedAnnouncement.text}</p>
            </div>
          </div>

          <div className="chat-messages" ref={messagesRef}>
            {groups.map(([date, msgs], groupIndex) => (
              <div key={date}>
                <div className="chat-date-separator">{formatDate(date)}</div>
                {msgs.map((m, msgIndex) => {
                  const outgoing = m.senderId === user?.id
                  const isFirstUnread = groupIndex === groups.length - 1 && msgIndex === msgs.length - 2 && msgs.length > 1
                  return (
                    <div key={m.id}>
                      {isFirstUnread && <div className="chat-date-separator chat-unread-divider">Unread messages</div>}
                      <div className={cn('chat-bubble-row', outgoing && 'is-outgoing')}>
                        {!outgoing && <Avatar name={m.senderName} size="sm" />}
                        <div className={cn('chat-bubble', outgoing && 'chat-bubble--outgoing')}>
                          {!outgoing && <div className="chat-bubble__sender">{m.senderName}</div>}
                          <div>{m.text}</div>
                          {m.attachment && (
                            <div className="chat-bubble__attachment">
                              <Paperclip size={14} /> {m.attachment.name}
                            </div>
                          )}
                          <div className="chat-bubble__time">{m.time}</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          <div className="chat-composer row row-gap-sm">
            <button className="btn btn-icon btn-ghost" onClick={() => toast.info('Attachment upload is a demo-only control.')} aria-label="Attach">
              <Paperclip size={18} />
            </button>
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder={`Message ${batch?.name ?? ''}…`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button className="btn btn-icon btn-primary" onClick={handleSend} aria-label="Send">
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="card chat-layout__info laptop-only stack stack-md">
        <span className="text-caption">Pinned announcements</span>
        <div className="stack stack-sm">
          <div className="text-body" style={{ fontWeight: 700 }}>{pinnedAnnouncement.author}</div>
          <p className="text-secondary">{pinnedAnnouncement.text}</p>
        </div>
        <button className="text-secondary row row-gap-sm" style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
          <Flag size={14} /> Report a message
        </button>
      </div>

      {showMembers && (
        <div className="modal-overlay mobile-only" onClick={() => setShowMembers(false)}>
          <div className="sheet-content" style={{ position: 'fixed', left: 0, right: 0, bottom: 0 }} onClick={(e) => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 'var(--space-3)' }}>
              <h3 className="heading-sm">Members</h3>
              <button className="btn btn-icon btn-ghost" onClick={() => setShowMembers(false)}><X size={18} /></button>
            </div>
            {memberList}
          </div>
        </div>
      )}
    </div>
  )
}
