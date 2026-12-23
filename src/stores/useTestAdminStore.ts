import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { DailyChallenge, Test } from '@/types'
import { dailyChallenges as seedChallenges, tests as seedTests } from '@/data'
import { generateId } from '@/utils/id'

interface TestAdminState {
  tests: Test[]
  challenges: DailyChallenge[]
  hydrated: boolean
  hydrateSeed: () => void
  createTest: (test: Omit<Test, 'id' | 'status'>) => string
  updateTest: (id: string, patch: Partial<Test>) => void
  deleteTest: (id: string) => void
  publishTest: (id: string) => void
  createChallenge: (challenge: Omit<DailyChallenge, 'id' | 'status'>) => string
  updateChallenge: (id: string, patch: Partial<DailyChallenge>) => void
  deleteChallenge: (id: string) => void
}

export const useTestAdminStore = create<TestAdminState>()(
  persist(
    (set, get) => ({
      tests: [],
      challenges: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ tests: seedTests, challenges: seedChallenges, hydrated: true })
      },

      createTest: (test) => {
        const id = generateId('test')
        set((s) => ({ tests: [{ ...test, id, status: 'draft' }, ...s.tests] }))
        return id
      },

      updateTest: (id, patch) => set((s) => ({ tests: s.tests.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),

      deleteTest: (id) => set((s) => ({ tests: s.tests.filter((t) => t.id !== id) })),

      publishTest: (id) =>
        set((s) => ({ tests: s.tests.map((t) => (t.id === id ? { ...t, status: 'published' } : t)) })),

      createChallenge: (challenge) => {
        const id = generateId('challenge')
        set((s) => ({ challenges: [{ ...challenge, id, status: 'scheduled' }, ...s.challenges] }))
        return id
      },

      updateChallenge: (id, patch) =>
        set((s) => ({ challenges: s.challenges.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),

      deleteChallenge: (id) => set((s) => ({ challenges: s.challenges.filter((c) => c.id !== id) })),
    }),
    {
      name: 'c3one:test-admin',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
