import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { adminUsers, adminCourses, permissionModules, permissionActions } from '@/data/mock/admin'
import { batches } from '@/data/mock/courses'

function defaultPermissions() {
  const grid = {}
  permissionModules.forEach((mod) => {
    grid[mod] = {}
    permissionActions.forEach((action) => {
      grid[mod][action] = action === 'View'
    })
  })
  return grid
}

export const useAdminStore = create(
  persist(
    (set, get) => ({
      users: adminUsers,
      permissions: defaultPermissions(),
      courses: adminCourses,
      batches,
      enrollments: {}, // { [studentId]: { feeAgreed: bool, dropped: bool } }
      builtTests: [],

      setUserStatus: (id, status) =>
        set((state) => ({ users: state.users.map((u) => (u.id === id ? { ...u, status } : u)) })),
      setUserRole: (id, role) =>
        set((state) => ({ users: state.users.map((u) => (u.id === id ? { ...u, role } : u)) })),
      deleteUser: (id) => set((state) => ({ users: state.users.filter((u) => u.id !== id) })),

      togglePermission: (mod, action) =>
        set((state) => ({
          permissions: {
            ...state.permissions,
            [mod]: { ...state.permissions[mod], [action]: !state.permissions[mod][action] },
          },
        })),

      addCourse: (course) =>
        set((state) => ({ courses: [...state.courses, { id: `course-${Date.now()}`, ...course }] })),
      updateCourse: (id, patch) =>
        set((state) => ({ courses: state.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      deleteCourse: (id) => set((state) => ({ courses: state.courses.filter((c) => c.id !== id) })),
      toggleCourseStatus: (id) =>
        set((state) => ({
          courses: state.courses.map((c) =>
            c.id === id ? { ...c, status: c.status === 'Published' ? 'Draft' : 'Published' } : c,
          ),
        })),
      duplicateCourse: (id) =>
        set((state) => {
          const course = state.courses.find((c) => c.id === id)
          if (!course) return state
          return {
            courses: [
              ...state.courses,
              { ...course, id: `course-${Date.now()}`, name: `${course.name} (Copy)`, status: 'Draft' },
            ],
          }
        }),

      addBatch: (batch) =>
        set((state) => ({ batches: [...state.batches, { id: `batch-${Date.now()}`, status: 'upcoming', studentCount: 0, ...batch }] })),
      moveBatch: (studentId, newBatchId) =>
        set((state) => ({
          enrollments: { ...state.enrollments, [studentId]: { ...state.enrollments[studentId], batchId: newBatchId } },
        })),
      setEnrollment: (studentId, patch) =>
        set((state) => ({
          enrollments: { ...state.enrollments, [studentId]: { ...state.enrollments[studentId], ...patch } },
        })),
      getEnrollment: (studentId) => get().enrollments[studentId] ?? { feeAgreed: true, dropped: false },

      publishTest: (test) => set((state) => ({ builtTests: [...state.builtTests, test] })),
      deleteBuiltTest: (id) => set((state) => ({ builtTests: state.builtTests.filter((t) => t.id !== id) })),
    }),
    { name: 'c3one-admin' },
  ),
)
