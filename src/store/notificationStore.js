import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { notificationsSeed } from '@/data/mock/notifications'

export const useNotificationStore = create(
  persist(
    (set, get) => ({
      notifications: notificationsSeed,

      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      markAllAsRead: () =>
        set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })) })),
      getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
      reset: () => set({ notifications: notificationsSeed }),
    }),
    { name: 'c3one-notifications' },
  ),
)
