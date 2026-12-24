import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Zap, ClipboardList, FileText, MessageCircle, BookOpen } from 'lucide-react'
import { useNotificationStore } from '@/store/notificationStore'
import { CATEGORY_META } from '@/data/mock/notifications'
import { Button } from '@/components/ui/Button'

const ICONS = { challenge: Zap, test: ClipboardList, assignment: FileText, chat: MessageCircle, course: BookOpen }

function groupLabel(dateStr) {
  const today = new Date().toISOString().slice(0, 10)
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  if (dateStr === today) return 'Today'
  if (dateStr === yesterday) return 'Yesterday'
  return 'Earlier'
}

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead } = useNotificationStore()

  const groups = useMemo(() => {
    const order = ['Today', 'Yesterday', 'Earlier']
    const byGroup = { Today: [], Yesterday: [], Earlier: [] }
    notifications.forEach((n) => byGroup[groupLabel(n.date)].push(n))
    return order.filter((g) => byGroup[g].length > 0).map((g) => [g, byGroup[g]])
  }, [notifications])

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="stack stack-lg">
      <div className="row-between">
        <h1 className="heading-lg">Notifications</h1>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={markAllAsRead}>Mark all as read</Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon"><Bell size={24} /></div>
          <h2 className="heading-sm">No notifications yet</h2>
        </div>
      ) : (
        <div className="stack stack-lg">
          {groups.map(([label, items]) => (
            <div key={label} className="stack stack-sm">
              <span className="text-caption">{label}</span>
              {items.map((n) => {
                const Icon = ICONS[n.category] ?? Bell
                const meta = CATEGORY_META[n.category]
                return (
                  <Link
                    key={n.id}
                    to={n.href}
                    className={`card card-interactive row row-gap-md notification-row ${!n.read ? 'is-unread' : ''}`}
                    onClick={() => markAsRead(n.id)}
                  >
                    <div className={`icon-tile icon-tile--${meta?.tile ?? 'notes'}`}>
                      <Icon size={18} strokeWidth={1.75} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="text-body" style={{ fontWeight: 700 }}>{n.title}</div>
                      <div className="text-secondary">{n.description}</div>
                      <div className="text-caption" style={{ marginTop: 'var(--space-1)' }}>{n.time}</div>
                    </div>
                    {!n.read && <span className="notification-dot" />}
                  </Link>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
