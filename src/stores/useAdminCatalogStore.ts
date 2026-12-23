import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Batch, Course } from '@/types'
import { batches as seedBatches, courses as seedCourses } from '@/data'
import { generateId } from '@/utils/id'

interface AdminCatalogState {
  courses: Course[]
  batches: Batch[]
  hydrated: boolean
  hydrateSeed: () => void
  createCourse: (course: Omit<Course, 'id' | 'createdAt' | 'updatedAt' | 'studentCount' | 'entityStatus' | 'status'>) => string
  updateCourse: (id: string, patch: Partial<Course>) => void
  deleteCourse: (id: string) => void
  duplicateCourse: (id: string) => void
  toggleCoursePublish: (id: string) => void
  createBatch: (batch: Omit<Batch, 'id' | 'studentIds' | 'status'>) => string
  updateBatch: (id: string, patch: Partial<Batch>) => void
  deleteBatch: (id: string) => void
  enrollStudent: (batchId: string, studentId: string) => void
  removeStudentFromBatch: (batchId: string, studentId: string) => void
}

export const useAdminCatalogStore = create<AdminCatalogState>()(
  persist(
    (set, get) => ({
      courses: [],
      batches: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ courses: seedCourses, batches: seedBatches, hydrated: true })
      },

      createCourse: (course) => {
        const id = generateId('course')
        const now = new Date().toISOString()
        set((s) => ({
          courses: [
            { ...course, id, status: 'draft', entityStatus: 'active', studentCount: 0, createdAt: now, updatedAt: now },
            ...s.courses,
          ],
        }))
        return id
      },

      updateCourse: (id, patch) =>
        set((s) => ({
          courses: s.courses.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c)),
        })),

      deleteCourse: (id) => set((s) => ({ courses: s.courses.filter((c) => c.id !== id) })),

      duplicateCourse: (id) =>
        set((s) => {
          const original = s.courses.find((c) => c.id === id)
          if (!original) return s
          const now = new Date().toISOString()
          const copy: Course = { ...original, id: generateId('course'), title: `${original.title} (Copy)`, status: 'draft', studentCount: 0, createdAt: now, updatedAt: now }
          return { courses: [copy, ...s.courses] }
        }),

      toggleCoursePublish: (id) =>
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === id ? { ...c, status: c.status === 'published' ? 'unpublished' : 'published', updatedAt: new Date().toISOString() } : c,
          ),
        })),

      createBatch: (batch) => {
        const id = generateId('batch')
        set((s) => ({ batches: [{ ...batch, id, studentIds: [], status: 'upcoming' }, ...s.batches] }))
        return id
      },

      updateBatch: (id, patch) => set((s) => ({ batches: s.batches.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),

      deleteBatch: (id) => set((s) => ({ batches: s.batches.filter((b) => b.id !== id) })),

      enrollStudent: (batchId, studentId) =>
        set((s) => ({
          batches: s.batches.map((b) =>
            b.id === batchId && !b.studentIds.includes(studentId) ? { ...b, studentIds: [...b.studentIds, studentId] } : b,
          ),
        })),

      removeStudentFromBatch: (batchId, studentId) =>
        set((s) => ({
          batches: s.batches.map((b) => (b.id === batchId ? { ...b, studentIds: b.studentIds.filter((id) => id !== studentId) } : b)),
        })),
    }),
    {
      name: 'c3one:admin-catalog',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
