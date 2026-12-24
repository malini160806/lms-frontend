import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { dailyChallenge } from '@/data/mock/dashboard'
import { challengeHistory } from '@/data/mock/challenges'

function seedSchedule() {
  const today = {
    id: 'sched-today',
    date: new Date().toISOString().slice(0, 10),
    title: dailyChallenge.title,
    maxAttempts: 2,
    startTime: '00:00',
    expiryTime: '23:59',
    status: 'live',
  }
  const past = challengeHistory.map((h, i) => ({
    id: `sched-${i}`,
    date: h.date,
    title: h.title,
    maxAttempts: 2,
    startTime: '00:00',
    expiryTime: '23:59',
    status: 'closed',
  }))
  return [today, ...past]
}

export const useChallengeAdminStore = create(
  persist(
    (set) => ({
      schedule: seedSchedule(),
      addChallenge: (entry) =>
        set((state) => ({ schedule: [{ id: `sched-${Date.now()}`, status: 'scheduled', ...entry }, ...state.schedule] })),
      closeEarly: (id) =>
        set((state) => ({ schedule: state.schedule.map((s) => (s.id === id ? { ...s, status: 'closed' } : s)) })),
    }),
    { name: 'c3one-challenge-admin' },
  ),
)
