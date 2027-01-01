import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useChallengeAdminStore } from '@/store/challengeAdminStore'

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

// The per-day attempt cap is whatever the admin scheduled today's challenge
// with (ChallengeSchedulerPage), not a fixed student-side constant - so
// raising/lowering it there actually changes what a student can do, instead
// of the two sides silently disagreeing.
function getMaxAttemptsToday() {
  const today = useChallengeAdminStore.getState().schedule.find((s) => s.date === todayKey())
  return today?.maxAttempts ?? 2
}

export const useChallengeStore = create(
  persist(
    (set, get) => ({
      attemptsByDate: {}, // { '2026-12-24': { attemptsUsed, bestScore } }

      getAttemptsUsedToday: () => get().attemptsByDate[todayKey()]?.attemptsUsed ?? 0,
      getAttemptsLeftToday: () => getMaxAttemptsToday() - (get().attemptsByDate[todayKey()]?.attemptsUsed ?? 0),
      getBestScoreToday: () => get().attemptsByDate[todayKey()]?.bestScore ?? 0,

      recordAttempt: (percent) =>
        set((state) => {
          const key = todayKey()
          const existing = state.attemptsByDate[key] ?? { attemptsUsed: 0, bestScore: 0 }
          return {
            attemptsByDate: {
              ...state.attemptsByDate,
              [key]: {
                attemptsUsed: existing.attemptsUsed + 1,
                bestScore: Math.max(existing.bestScore, percent),
              },
            },
          }
        }),

      reset: () => set({ attemptsByDate: {} }),
    }),
    { name: 'c3one-challenge' },
  ),
)
