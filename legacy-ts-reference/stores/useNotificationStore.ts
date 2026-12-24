import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Notification } from '@/types'
import { notifications as seedNotifications } from '@/data'

interface NotificationState {
  items: Notification[]
  hydrated: boolean
  hydrateSeed: () => void
  getForUser: (userId: string) => Notification[]
  getUnreadCount: (userId: string) => number
  markRead: (id: string) => void
  markAllRead: (userId: string) => void
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ items: seedNotifications, hydrated: true })
      },

      getForUser: (userId) =>
        get()
          .items.filter((n) => n.userId === userId)
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),

      getUnreadCount: (userId) => get().items.filter((n) => n.userId === userId && !n.isRead).length,

      markRead: (id) => set((s) => ({ items: s.items.map((n) => (n.id === id ? { ...n, isRead: true } : n)) })),

      markAllRead: (userId) =>
        set((s) => ({ items: s.items.map((n) => (n.userId === userId ? { ...n, isRead: true } : n)) })),
    }),
    {
      name: 'c3one:notifications',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
