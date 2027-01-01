import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Bookmarked questions and notes, shared across Practice, Notes Reader,
// Answer Review and the Bookmarks screen.
export const useBookmarkStore = create(
  persist(
    (set, get) => ({
      questionIds: ['q-som-1'],
      noteTopicIds: ['topic-som-1-2'],

      toggleQuestion: (id) =>
        set((state) => ({
          questionIds: state.questionIds.includes(id)
            ? state.questionIds.filter((q) => q !== id)
            : [...state.questionIds, id],
        })),
      toggleNote: (topicId) =>
        set((state) => ({
          noteTopicIds: state.noteTopicIds.includes(topicId)
            ? state.noteTopicIds.filter((t) => t !== topicId)
            : [...state.noteTopicIds, topicId],
        })),
      isQuestionBookmarked: (id) => get().questionIds.includes(id),
      isNoteBookmarked: (topicId) => get().noteTopicIds.includes(topicId),
      reset: () => set({ questionIds: ['q-som-1'], noteTopicIds: ['topic-som-1-2'] }),
    }),
    { name: 'c3one-bookmarks' },
  ),
)
