import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Role, User } from '@/types'
import { admins, faculty, students } from '@/data'
import { DEMO_ACCOUNTS } from '@/constants/demoAccounts'
import { clearUserStorage } from '@/utils/storage'

function findUserByEmail(email: string): User | undefined {
  const lower = email.toLowerCase()
  return (
    students.find((s) => s.email.toLowerCase() === lower) ??
    faculty.find((f) => f.email.toLowerCase() === lower) ??
    admins.find((a) => a.email.toLowerCase() === lower)
  )
}

interface AuthState {
  currentUser: User | null
  isAuthenticated: boolean
  isAuthenticating: boolean
  authError: string | null
  login: (email: string, password: string) => Promise<{ success: boolean; role?: Role }>
  loginAsDemo: (role: Role) => Promise<{ success: boolean; role?: Role }>
  logout: () => void
  updateCurrentUser: (patch: Partial<User>) => void
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      isAuthenticating: false,
      authError: null,

      login: async (email, password) => {
        set({ isAuthenticating: true, authError: null })
        await new Promise((r) => setTimeout(r, 600))
        const demo = DEMO_ACCOUNTS.find((d) => d.email.toLowerCase() === email.toLowerCase())
        const user = findUserByEmail(email)

        if (!user || (demo && demo.password !== password)) {
          set({ isAuthenticating: false, authError: 'Invalid email or password. Please try the demo accounts shown below.' })
          return { success: false }
        }

        set({ currentUser: user, isAuthenticated: true, isAuthenticating: false, authError: null })
        return { success: true, role: user.role }
      },

      loginAsDemo: async (role) => {
        const demo = DEMO_ACCOUNTS.find((d) => d.role === role)
        if (!demo) return { success: false }
        return get().login(demo.email, demo.password)
      },

      logout: () => {
        const userId = get().currentUser?.id
        set({ currentUser: null, isAuthenticated: false })
        if (userId) clearUserStorage(userId)
      },

      updateCurrentUser: (patch) => {
        const current = get().currentUser
        if (!current) return
        set({ currentUser: { ...current, ...patch } as User })
      },

      clearError: () => set({ authError: null }),
    }),
    {
      name: 'c3one:auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ currentUser: state.currentUser, isAuthenticated: state.isAuthenticated }),
    },
  ),
)
