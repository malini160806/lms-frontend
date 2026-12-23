import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { chapters, getChaptersBySubject, getSubjectsByCourse } from '@/data'

interface CourseProgressState {
  completedChaptersByStudent: Record<string, string[]>
  completedTopicsByStudent: Record<string, string[]>
  markChapterComplete: (studentId: string, chapterId: string) => void
  markTopicComplete: (studentId: string, topicId: string) => void
  isTopicComplete: (studentId: string, topicId: string) => boolean
  isChapterComplete: (studentId: string, chapterId: string) => boolean
  getCourseProgress: (studentId: string, courseId: string) => number
  getSubjectProgress: (studentId: string, subjectId: string) => number
}

export const useCourseStore = create<CourseProgressState>()(
  persist(
    (set, get) => ({
      completedChaptersByStudent: {},
      completedTopicsByStudent: {},

      markChapterComplete: (studentId, chapterId) =>
        set((s) => {
          const existing = s.completedChaptersByStudent[studentId] ?? []
          if (existing.includes(chapterId)) return s
          return {
            completedChaptersByStudent: {
              ...s.completedChaptersByStudent,
              [studentId]: [...existing, chapterId],
            },
          }
        }),

      markTopicComplete: (studentId, topicId) =>
        set((s) => {
          const existing = s.completedTopicsByStudent[studentId] ?? []
          if (existing.includes(topicId)) return s
          return {
            completedTopicsByStudent: {
              ...s.completedTopicsByStudent,
              [studentId]: [...existing, topicId],
            },
          }
        }),

      isTopicComplete: (studentId, topicId) =>
        (get().completedTopicsByStudent[studentId] ?? []).includes(topicId),

      isChapterComplete: (studentId, chapterId) =>
        (get().completedChaptersByStudent[studentId] ?? []).includes(chapterId),

      getCourseProgress: (studentId, courseId) => {
        const subjects = getSubjectsByCourse(courseId)
        const allChapterIds = subjects.flatMap((s) => getChaptersBySubject(s.id).map((c) => c.id))
        if (allChapterIds.length === 0) return 0
        const completed = get().completedChaptersByStudent[studentId] ?? []
        const doneCount = allChapterIds.filter((id) => completed.includes(id)).length
        return Math.round((doneCount / allChapterIds.length) * 100)
      },

      getSubjectProgress: (studentId, subjectId) => {
        const subjectChapters = chapters.filter((c) => c.subjectId === subjectId)
        if (subjectChapters.length === 0) return 0
        const completed = get().completedChaptersByStudent[studentId] ?? []
        const doneCount = subjectChapters.filter((c) => completed.includes(c.id)).length
        return Math.round((doneCount / subjectChapters.length) * 100)
      },
    }),
    {
      name: 'c3one:course-progress',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
