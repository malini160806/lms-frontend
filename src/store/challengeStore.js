import { create } from 'zustand'
import { persist } from 'zustand/middleware'

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export const useChallengeStore = create(
  persist(
    (set, get) => ({
      attemptsByDate: {}, // { '2026-12-24': { attemptsUsed, bestScore } }
      maxAttemptsPerDay: 2,

      getAttemptsUsedToday: () => get().attemptsByDate[todayKey()]?.attemptsUsed ?? 0,
      getAttemptsLeftToday: () => get().maxAttemptsPerDay - (get().attemptsByDate[todayKey()]?.attemptsUsed ?? 0),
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
    }),
    { name: 'c3one-challenge' },
  ),
)
