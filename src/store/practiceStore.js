import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { subjects } from '@/data/mock/subjects'

export const UNLOCK_THRESHOLD = 60
export const MASTERY_THRESHOLD = 75

// Flat, ordered list of every topic across every subject - used to find "the
// previous topic" for the sequential unlock rule.
export function getOrderedTopics() {
  return subjects.flatMap((subject) =>
    subject.units.flatMap((unit) =>
      unit.topics.map((topic) => ({ topicId: topic.id, subjectId: subject.id, unitId: unit.id })),
    ),
  )
}

function getSubjectTopicIds(subjectId) {
  const subject = subjects.find((s) => s.id === subjectId)
  if (!subject) return []
  return subject.units.flatMap((u) => u.topics.map((t) => t.id))
}

function seedProgress() {
  const seeded = {
    'topic-som-1-1': { attempts: 3, bestPercent: 92, lastAttemptAt: '2026-11-02T10:00:00Z' },
    'topic-som-1-2': { attempts: 2, bestPercent: 80, lastAttemptAt: '2026-11-10T10:00:00Z' },
    'topic-som-2-1': { attempts: 1, bestPercent: 40, lastAttemptAt: '2026-12-20T10:00:00Z' },
  }
  return seeded
}

export const usePracticeStore = create(
  persist(
    (set, get) => ({
      topicProgress: seedProgress(),

      recordAttempt: (topicId, percent) =>
        set((state) => {
          const existing = state.topicProgress[topicId]
          return {
            topicProgress: {
              ...state.topicProgress,
              [topicId]: {
                attempts: (existing?.attempts ?? 0) + 1,
                bestPercent: Math.max(existing?.bestPercent ?? 0, percent),
                lastAttemptAt: new Date().toISOString(),
              },
            },
          }
        }),

      getTopicProgress: (topicId) => get().topicProgress[topicId] ?? { attempts: 0, bestPercent: 0 },

      isTopicUnlocked: (topicId) => {
        const ordered = getOrderedTopics()
        const index = ordered.findIndex((t) => t.topicId === topicId)
        if (index <= 0) return true
        const previous = ordered[index - 1]
        const prevProgress = get().topicProgress[previous.topicId]
        return (prevProgress?.bestPercent ?? 0) >= UNLOCK_THRESHOLD
      },

      isTopicMastered: (topicId) => (get().topicProgress[topicId]?.bestPercent ?? 0) >= MASTERY_THRESHOLD,

      // Average best-attempt percent across a subject's topics - the live
      // counterpart to the old static per-subject mock percentages, so
      // completing practice questions actually moves this number instead of
      // it being a fixed decorative figure.
      getSubjectPercent: (subjectId) => {
        const topicIds = getSubjectTopicIds(subjectId)
        if (topicIds.length === 0) return 0
        const total = topicIds.reduce((sum, id) => sum + (get().topicProgress[id]?.bestPercent ?? 0), 0)
        return Math.round(total / topicIds.length)
      },

      reset: () => set({ topicProgress: seedProgress() }),
    }),
    { name: 'c3one-practice' },
  ),
)
