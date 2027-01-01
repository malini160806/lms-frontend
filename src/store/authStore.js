import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ROLES } from '@/constants/roles'
import { useOnboardingStore } from '@/store/onboardingStore'
import { usePracticeStore } from '@/store/practiceStore'
import { useExamStore } from '@/store/examStore'
import { useBookmarkStore } from '@/store/bookmarkStore'
import { useNotesProgressStore } from '@/store/notesProgressStore'
import { useNotificationStore } from '@/store/notificationStore'
import { useChatStore } from '@/store/chatStore'
import { useAssignmentStore } from '@/store/assignmentStore'
import { useChallengeStore } from '@/store/challengeStore'

// Every piece of per-student progress/identity state that must never leak
// from one logged-in account into the next (platform-wide mock data - admin
// store, question bank, shared batch chat messages - correctly stays put,
// the same way it would with a real multi-user backend).
function resetPerStudentState() {
  useOnboardingStore.getState().reset()
  usePracticeStore.getState().reset()
  useExamStore.getState().reset()
  useBookmarkStore.getState().reset()
  useNotesProgressStore.getState().reset()
  useNotificationStore.getState().reset()
  useChatStore.getState().resetPersonalPrefs()
  useAssignmentStore.getState().reset()
  useChallengeStore.getState().reset()
}

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      hasCompletedProfile: false,
      // zustand/persist rehydrates from localStorage asynchronously, so on a
      // hard page load the store briefly holds its initial (logged-out)
      // state before the persisted session loads. Routes must wait for this
      // flag before deciding to redirect, or a page refresh while logged in
      // incorrectly bounces to /login.
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),

      login: (user) =>
        set({
          user,
          isAuthenticated: true,
          hasCompletedProfile: Boolean(user.profileCompletedAt),
        }),

      logout: () => {
        resetPerStudentState()
        set({ user: null, isAuthenticated: false, hasCompletedProfile: false })
      },

      completeProfile: (profileData) =>
        set((state) => ({
          user: state.user
            ? { ...state.user, ...profileData, profileCompletedAt: new Date().toISOString() }
            : state.user,
          hasCompletedProfile: true,
        })),

      updateUser: (patch) =>
        set((state) => ({ user: state.user ? { ...state.user, ...patch } : state.user })),

      isStudent: () => useAuthStore.getState().user?.role === ROLES.STUDENT,
      isAdminOrEmployee: () => {
        const role = useAuthStore.getState().user?.role
        return role === ROLES.ADMIN || role === ROLES.EMPLOYEE
      },
    }),
    {
      name: 'c3one-auth',
      // Never persist passwords or secrets - the mock service layer already
      // strips them before a user object reaches the store.
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        hasCompletedProfile: state.hasCompletedProfile,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    },
  ),
)
