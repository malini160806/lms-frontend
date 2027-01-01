import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Which note topics the student has marked as read, shared between the
// Notes Reader's "Mark section as done" control and anywhere else that
// might show read status - kept separate from practiceStore's topicProgress
// (practice-attempt mastery) since reading a topic and mastering its
// practice questions are tracked independently.
export const useNotesProgressStore = create(
  persist(
    (set, get) => ({
      readTopicIds: [],

      markTopicRead: (topicId) =>
        set((state) => ({
          readTopicIds: state.readTopicIds.includes(topicId)
            ? state.readTopicIds
            : [...state.readTopicIds, topicId],
        })),
      isTopicRead: (topicId) => get().readTopicIds.includes(topicId),
      reset: () => set({ readTopicIds: [] }),
    }),
    { name: 'c3one-notes-progress' },
  ),
)
