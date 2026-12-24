import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ROLES } from '@/constants/roles'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      hasCompletedProfile: false,

      login: (user) =>
        set({
          user,
          isAuthenticated: true,
          hasCompletedProfile: Boolean(user.profileCompletedAt),
        }),

      logout: () => set({ user: null, isAuthenticated: false, hasCompletedProfile: false }),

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
    },
  ),
)
