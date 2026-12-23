import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Chapter, Subject, Topic } from '@/types'
import { chapters as seedChapters, subjects as seedSubjects, topics as seedTopics } from '@/data'
import { generateId } from '@/utils/id'

interface SyllabusState {
  subjects: Subject[]
  chapters: Chapter[]
  topics: Topic[]
  hydrated: boolean
  hydrateSeed: () => void

  createSubject: (subject: Omit<Subject, 'id' | 'chapterIds' | 'status'>) => string
  updateSubject: (id: string, patch: Partial<Subject>) => void
  deleteSubject: (id: string) => void
  toggleSubjectPublish: (id: string) => void

  createChapter: (chapter: Omit<Chapter, 'id' | 'topicIds' | 'status'>) => string
  updateChapter: (id: string, patch: Partial<Chapter>) => void
  deleteChapter: (id: string) => void
  toggleChapterPublish: (id: string) => void

  createTopic: (topic: Omit<Topic, 'id' | 'status' | 'isLocked'>) => string
  updateTopic: (id: string, patch: Partial<Topic>) => void
  deleteTopic: (id: string) => void
  toggleTopicPublish: (id: string) => void
  toggleTopicLock: (id: string) => void
}

export const useSyllabusStore = create<SyllabusState>()(
  persist(
    (set, get) => ({
      subjects: [],
      chapters: [],
      topics: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ subjects: seedSubjects, chapters: seedChapters, topics: seedTopics, hydrated: true })
      },

      createSubject: (subject) => {
        const id = generateId('subj')
        set((s) => ({ subjects: [...s.subjects, { ...subject, id, chapterIds: [], status: 'draft' }] }))
        return id
      },
      updateSubject: (id, patch) =>
        set((s) => ({ subjects: s.subjects.map((sub) => (sub.id === id ? { ...sub, ...patch } : sub)) })),
      deleteSubject: (id) =>
        set((s) => ({
          subjects: s.subjects.filter((sub) => sub.id !== id),
          chapters: s.chapters.filter((c) => c.subjectId !== id),
          topics: s.topics.filter((t) => s.chapters.find((c) => c.id === t.chapterId)?.subjectId !== id),
        })),
      toggleSubjectPublish: (id) =>
        set((s) => ({
          subjects: s.subjects.map((sub) =>
            sub.id === id ? { ...sub, status: sub.status === 'published' ? 'draft' : 'published' } : sub,
          ),
        })),

      createChapter: (chapter) => {
        const id = generateId('ch')
        set((s) => ({
          chapters: [...s.chapters, { ...chapter, id, topicIds: [], status: 'draft' }],
          subjects: s.subjects.map((sub) => (sub.id === chapter.subjectId ? { ...sub, chapterIds: [...sub.chapterIds, id] } : sub)),
        }))
        return id
      },
      updateChapter: (id, patch) =>
        set((s) => ({ chapters: s.chapters.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      deleteChapter: (id) =>
        set((s) => ({
          chapters: s.chapters.filter((c) => c.id !== id),
          topics: s.topics.filter((t) => t.chapterId !== id),
          subjects: s.subjects.map((sub) => ({ ...sub, chapterIds: sub.chapterIds.filter((cid) => cid !== id) })),
        })),
      toggleChapterPublish: (id) =>
        set((s) => ({
          chapters: s.chapters.map((c) => (c.id === id ? { ...c, status: c.status === 'published' ? 'draft' : 'published' } : c)),
        })),

      createTopic: (topic) => {
        const id = generateId('tp')
        set((s) => ({
          topics: [...s.topics, { ...topic, id, status: 'draft', isLocked: false }],
          chapters: s.chapters.map((c) => (c.id === topic.chapterId ? { ...c, topicIds: [...c.topicIds, id] } : c)),
        }))
        return id
      },
      updateTopic: (id, patch) =>
        set((s) => ({ topics: s.topics.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      deleteTopic: (id) =>
        set((s) => ({
          topics: s.topics.filter((t) => t.id !== id),
          chapters: s.chapters.map((c) => ({ ...c, topicIds: c.topicIds.filter((tid) => tid !== id) })),
        })),
      toggleTopicPublish: (id) =>
        set((s) => ({
          topics: s.topics.map((t) => (t.id === id ? { ...t, status: t.status === 'published' ? 'draft' : 'published' } : t)),
        })),
      toggleTopicLock: (id) =>
        set((s) => ({ topics: s.topics.map((t) => (t.id === id ? { ...t, isLocked: !t.isLocked } : t)) })),
    }),
    {
      name: 'c3one:syllabus',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
