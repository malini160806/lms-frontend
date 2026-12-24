import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { FeedbackItem } from '@/types'
import { feedbackItems as seedFeedback } from '@/data'
import { generateId } from '@/utils/id'

interface FeedbackState {
  items: FeedbackItem[]
  hydrated: boolean
  hydrateSeed: () => void
  getForStudent: (studentId: string) => FeedbackItem[]
  submitFeedback: (params: Omit<FeedbackItem, 'id' | 'createdAt' | 'status'>) => void
  respondToFeedback: (id: string, response: string, assignedFacultyId?: string) => void
  updateStatus: (id: string, status: FeedbackItem['status']) => void
}

export const useFeedbackStore = create<FeedbackState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ items: seedFeedback, hydrated: true })
      },

      getForStudent: (studentId) => get().items.filter((f) => f.studentId === studentId),

      submitFeedback: (params) =>
        set((s) => ({
          items: [
            { ...params, id: generateId('fb'), status: 'open', createdAt: new Date().toISOString() },
            ...s.items,
          ],
        })),

      respondToFeedback: (id, response, assignedFacultyId) =>
        set((s) => ({
          items: s.items.map((f) =>
            f.id === id
              ? { ...f, response, status: 'resolved', resolvedAt: new Date().toISOString(), assignedFacultyId: assignedFacultyId ?? f.assignedFacultyId }
              : f,
          ),
        })),

      updateStatus: (id, status) =>
        set((s) => ({
          items: s.items.map((f) => (f.id === id ? { ...f, status, resolvedAt: status === 'resolved' ? new Date().toISOString() : f.resolvedAt } : f)),
        })),
    }),
    {
      name: 'c3one:feedback',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
