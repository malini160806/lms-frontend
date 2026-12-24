import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { EntityStatus, Role, User } from '@/types'
import { admins, faculty, students } from '@/data'
import { generateId } from '@/utils/id'

interface UserAdminState {
  users: User[]
  hydrated: boolean
  hydrateSeed: () => void
  createUser: (user: Omit<User, 'id' | 'createdAt'>) => string
  updateUser: (id: string, patch: Partial<User>) => void
  setStatus: (id: string, status: EntityStatus) => void
  setRole: (id: string, role: Role) => void
  deleteUser: (id: string) => void
}

export const useUserAdminStore = create<UserAdminState>()(
  persist(
    (set, get) => ({
      users: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ users: [...students, ...faculty, ...admins], hydrated: true })
      },

      createUser: (user) => {
        const id = generateId('user')
        set((s) => ({ users: [{ ...user, id, createdAt: new Date().toISOString() }, ...s.users] }))
        return id
      },

      updateUser: (id, patch) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) })),

      setStatus: (id, status) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, status } : u)) })),

      setRole: (id, role) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, role } : u)) })),

      deleteUser: (id) => set((s) => ({ users: s.users.filter((u) => u.id !== id) })),
    }),
    {
      name: 'c3one:user-admin',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
