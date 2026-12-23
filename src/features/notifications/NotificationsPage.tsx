import { useEffect, useMemo } from 'react'
import { Bell, BellRing, CheckCheck } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuthStore } from '@/stores/useAuthStore'
import { useNotificationStore } from '@/stores/useNotificationStore'
import { usePreferenceStore } from '@/stores/usePreferenceStore'
import { formatRelativeTime } from '@/utils/format'
import { filterNotificationsByPreferences } from '@/utils/notifications'

export function NotificationsPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const hydrateSeed = useNotificationStore((s) => s.hydrateSeed)
  const getForUser = useNotificationStore((s) => s.getForUser)
  const markRead = useNotificationStore((s) => s.markRead)
  const markAllRead = useNotificationStore((s) => s.markAllRead)
  const allItems = useNotificationStore((s) => s.items)

  useEffect(() => {
    hydrateSeed()
  }, [hydrateSeed])

  const userId = currentUser?.id ?? 'student-1'
  const notificationPrefs = usePreferenceStore((s) => s.getNotificationPrefs(userId))
  const notifications = useMemo(
    () => filterNotificationsByPreferences(getForUser(userId), notificationPrefs),
    [getForUser, userId, allItems, notificationPrefs],
  )
  const unread = notifications.filter((n) => !n.isRead)

  function renderList(list: typeof notifications) {
    if (list.length === 0) return <EmptyState icon={Bell} title="No notifications" />
    return (
      <div className="form-section">
        {list.map((n) => (
          <button
            type="button"
            className="notification-item"
            key={n.id}
            data-read={n.isRead ? 'true' : 'false'}
            onClick={() => markRead(n.id)}
          >
            <div className="notification-item-icon-wrap">
              <BellRing className="ui-button-icon" />
            </div>
            <div>
              <p className="notification-item-title">{n.title}</p>
              <p className="notification-item-message">{n.message}</p>
              <p className="text-caption">{formatRelativeTime(n.createdAt)}</p>
            </div>
            {!n.isRead && <span className="notification-unread-dot" />}
          </button>
        ))}
      </div>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Notifications"
        description="Stay updated on courses, tests and announcements."
        actions={
          <Button variant="secondary" onClick={() => markAllRead(userId)} disabled={unread.length === 0}>
            <CheckCheck className="ui-button-icon" />
            Mark all as read
          </Button>
        }
      />

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unread.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="all">{renderList(notifications)}</TabsContent>
        <TabsContent value="unread">{renderList(unread)}</TabsContent>
      </Tabs>
    </PageContainer>
  )
}
