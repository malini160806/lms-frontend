import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { NotificationPreferences, Theme } from '@/types'

const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  courseAnnouncements: true,
  newStudyMaterial: true,
  upcomingTests: true,
  testResults: true,
  dailyChallengeReminders: true,
  facultyAnnouncements: true,
  feedbackResponses: true,
}

interface PreferenceState {
  theme: 'light' | 'dark' | 'system'
  reducedMotion: boolean
  notificationPrefsByUser: Record<string, NotificationPreferences>
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setReducedMotion: (value: boolean) => void
  getNotificationPrefs: (userId: string) => NotificationPreferences
  setNotificationPrefs: (userId: string, prefs: NotificationPreferences) => void
}

export const usePreferenceStore = create<PreferenceState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      reducedMotion: false,
      notificationPrefsByUser: {},
      setTheme: (theme) => set({ theme }),
      setReducedMotion: (value) => set({ reducedMotion: value }),
      getNotificationPrefs: (userId) => get().notificationPrefsByUser[userId] ?? DEFAULT_NOTIFICATION_PREFS,
      setNotificationPrefs: (userId, prefs) =>
        set((s) => ({ notificationPrefsByUser: { ...s.notificationPrefsByUser, [userId]: prefs } })),
    }),
    {
      name: 'c3one:preferences',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export function resolveEffectiveTheme(theme: 'light' | 'dark' | 'system'): Theme {
  if (theme === 'system') {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return theme
}
