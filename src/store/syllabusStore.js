import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { subjects as seedSubjects } from '@/data/mock/subjects'

function withAdminFields(subjects) {
  return subjects.map((s) => ({
    active: true,
    confirmed: true,
    confirmedBy: 'Vikram Rao',
    confirmedDate: '2026-11-01',
    ...s,
    units: s.units.map((u) => ({ active: true, ...u, topics: u.topics.map((t) => ({ active: true, ...t })) })),
  }))
}

export const useSyllabusStore = create(
  persist(
    (set) => ({
      subjects: withAdminFields(seedSubjects),

      toggleSubjectActive: (id) =>
        set((state) => ({
          subjects: state.subjects.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
        })),
      toggleUnitActive: (subjectId, unitId) =>
        set((state) => ({
          subjects: state.subjects.map((s) =>
            s.id !== subjectId
              ? s
              : { ...s, units: s.units.map((u) => (u.id === unitId ? { ...u, active: !u.active } : u)) },
          ),
        })),
      toggleTopicActive: (subjectId, unitId, topicId) =>
        set((state) => ({
          subjects: state.subjects.map((s) =>
            s.id !== subjectId
              ? s
              : {
                  ...s,
                  units: s.units.map((u) =>
                    u.id !== unitId
                      ? u
                      : { ...u, topics: u.topics.map((t) => (t.id === topicId ? { ...t, active: !t.active } : t)) },
                  ),
                },
          ),
        })),
      addTopic: (subjectId, unitId, name) =>
        set((state) => ({
          subjects: state.subjects.map((s) =>
            s.id !== subjectId
              ? s
              : {
                  ...s,
                  units: s.units.map((u) =>
                    u.id !== unitId
                      ? u
                      : { ...u, topics: [...u.topics, { id: `topic-${Date.now()}`, name, active: true, subtopics: [] }] },
                  ),
                },
          ),
        })),
      reorderTopic: (subjectId, unitId, index, direction) =>
        set((state) => ({
          subjects: state.subjects.map((s) => {
            if (s.id !== subjectId) return s
            return {
              ...s,
              units: s.units.map((u) => {
                if (u.id !== unitId) return u
                const topics = [...u.topics]
                const target = index + direction
                if (target < 0 || target >= topics.length) return u
                ;[topics[index], topics[target]] = [topics[target], topics[index]]
                return { ...u, topics }
              }),
            }
          }),
        })),
    }),
    { name: 'c3one-syllabus-admin' },
  ),
)
