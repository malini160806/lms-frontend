import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Test-attempt state keyed by testId, persisted so an accidental refresh during
// the exam does not lose answers or the countdown (endAt is an absolute
// timestamp, not a counter, so the remaining time is always recomputed fresh).
export const useExamStore = create(
  persist(
    (set, get) => ({
      attempts: {},

      startAttempt: (testId, durationMinutes) =>
        set((state) => {
          if (state.attempts[testId] && !state.attempts[testId].submitted) return state
          const now = Date.now()
          return {
            attempts: {
              ...state.attempts,
              [testId]: {
                startedAt: now,
                endAt: now + durationMinutes * 60 * 1000,
                responses: {},
                markedForReview: [],
                visited: [],
                submitted: false,
                submittedAt: null,
              },
            },
          }
        }),

      visit: (testId, questionId) =>
        set((state) => {
          const attempt = state.attempts[testId]
          if (!attempt || attempt.visited.includes(questionId)) return state
          return {
            attempts: {
              ...state.attempts,
              [testId]: { ...attempt, visited: [...attempt.visited, questionId] },
            },
          }
        }),

      setResponse: (testId, questionId, value) =>
        set((state) => {
          const attempt = state.attempts[testId]
          if (!attempt) return state
          return {
            attempts: {
              ...state.attempts,
              [testId]: { ...attempt, responses: { ...attempt.responses, [questionId]: value } },
            },
          }
        }),

      clearResponse: (testId, questionId) =>
        set((state) => {
          const attempt = state.attempts[testId]
          if (!attempt) return state
          const responses = { ...attempt.responses }
          delete responses[questionId]
          return { attempts: { ...state.attempts, [testId]: { ...attempt, responses } } }
        }),

      toggleMarkForReview: (testId, questionId) =>
        set((state) => {
          const attempt = state.attempts[testId]
          if (!attempt) return state
          const marked = attempt.markedForReview.includes(questionId)
            ? attempt.markedForReview.filter((id) => id !== questionId)
            : [...attempt.markedForReview, questionId]
          return { attempts: { ...state.attempts, [testId]: { ...attempt, markedForReview: marked } } }
        }),

      submitAttempt: (testId) =>
        set((state) => {
          const attempt = state.attempts[testId]
          if (!attempt) return state
          return {
            attempts: {
              ...state.attempts,
              [testId]: { ...attempt, submitted: true, submittedAt: Date.now() },
            },
          }
        }),

      getAttempt: (testId) => get().attempts[testId],

      getRemainingSeconds: (testId) => {
        const attempt = get().attempts[testId]
        if (!attempt) return 0
        return Math.max(0, Math.round((attempt.endAt - Date.now()) / 1000))
      },

      reset: () => set({ attempts: {} }),
    }),
    { name: 'c3one-exam' },
  ),
)
