import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Submitting an assignment used to only update AssignmentsPage's own local
// state, so the status shown back on LecturesPage (and its "All
// assignments" list) never changed after a real submission. Overrides are
// keyed by lectureId and layered onto the static mock assignment so every
// screen that reads an assignment's status/file stays in sync.
export const useAssignmentStore = create(
  persist(
    (set, get) => ({
      overrides: {},

      submitAssignment: (lectureId, fileName) =>
        set((state) => ({
          overrides: { ...state.overrides, [lectureId]: { status: 'submitted', submittedFile: fileName } },
        })),

      getAssignmentState: (assignment) => {
        if (!assignment) return assignment
        const override = get().overrides[assignment.lectureId]
        return override ? { ...assignment, ...override } : assignment
      },

      reset: () => set({ overrides: {} }),
    }),
    { name: 'c3one-assignments' },
  ),
)
