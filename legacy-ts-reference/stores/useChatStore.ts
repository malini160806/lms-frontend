import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { ChatMessage } from '@/types'
import { chatMessages as seedMessages } from '@/data'
import { generateId } from '@/utils/id'

interface ChatState {
  messages: ChatMessage[]
  mutedStudentIds: string[]
  hydrated: boolean
  hydrateSeed: () => void
  getForBatch: (batchId: string) => ChatMessage[]
  getFlagged: () => ChatMessage[]
  sendMessage: (params: { batchId: string; senderId: string; senderName: string; senderRole: ChatMessage['senderRole']; text: string; replyToId?: string }) => void
  pinMessage: (id: string, pinned: boolean) => void
  deleteMessage: (id: string) => void
  flagMessage: (id: string, flagged: boolean) => void
  toggleMute: (studentId: string) => void
  isMuted: (studentId: string) => boolean
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      mutedStudentIds: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ messages: seedMessages, hydrated: true })
      },

      getForBatch: (batchId) =>
        get()
          .messages.filter((m) => m.batchId === batchId)
          .sort((a, b) => (a.createdAt > b.createdAt ? 1 : -1)),

      getFlagged: () => get().messages.filter((m) => m.isFlagged && !m.isDeleted),

      sendMessage: ({ batchId, senderId, senderName, senderRole, text, replyToId }) =>
        set((s) => ({
          messages: [
            ...s.messages,
            {
              id: generateId('msg'),
              batchId,
              senderId,
              senderName,
              senderRole,
              text,
              createdAt: new Date().toISOString(),
              isPinned: false,
              isDeleted: false,
              isFlagged: false,
              replyToId,
            },
          ],
        })),

      pinMessage: (id, pinned) =>
        set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, isPinned: pinned } : m)) })),

      deleteMessage: (id) =>
        set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, isDeleted: true } : m)) })),

      flagMessage: (id, flagged) =>
        set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, isFlagged: flagged } : m)) })),

      toggleMute: (studentId) =>
        set((s) => ({
          mutedStudentIds: s.mutedStudentIds.includes(studentId)
            ? s.mutedStudentIds.filter((id) => id !== studentId)
            : [...s.mutedStudentIds, studentId],
        })),

      isMuted: (studentId) => get().mutedStudentIds.includes(studentId),
    }),
    {
      name: 'c3one:chat',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
