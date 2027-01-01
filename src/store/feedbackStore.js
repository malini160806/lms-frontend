import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const SEED_FEEDBACK = [
  { id: 'fb-seed-1', category: 'Content issue', rating: 4, message: 'The Mohr\'s circle diagram on the notes page is a bit small on mobile.', platform: 'mobile', student: 'Karthik Subramaniam', linkedQuestion: null, date: '2026-12-20T10:00:00Z', status: 'open' },
  { id: 'fb-seed-2', category: 'Bug report', rating: 2, message: 'Test timer froze for a few seconds during Mock Test #4.', platform: 'web', student: 'Priya Narayanan', linkedQuestion: 'q-fm-2', date: '2026-12-18T14:30:00Z', status: 'reviewed' },
  { id: 'fb-seed-3', category: 'Feature request', rating: 5, message: 'Would love a dark mode toggle right on the dashboard header!', platform: 'web', student: 'Arjun Kumar', linkedQuestion: null, date: '2026-12-15T09:15:00Z', status: 'resolved' },
]

export const useFeedbackStore = create(
  persist(
    (set) => ({
      feedbackEntries: SEED_FEEDBACK,
      submitFeedback: (entry) =>
        set((state) => ({
          feedbackEntries: [
            { id: `fb-${Date.now()}`, date: new Date().toISOString(), status: 'open', student: 'Unknown student', linkedQuestion: null, ...entry },
            ...state.feedbackEntries,
          ],
        })),
      setStatus: (id, status) =>
        set((state) => ({ feedbackEntries: state.feedbackEntries.map((f) => (f.id === id ? { ...f, status } : f)) })),
    }),
    { name: 'c3one-feedback' },
  ),
)
