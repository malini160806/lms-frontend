import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { seedMessages } from '@/data/mock/messages'

const SEED_REPORTS = [
  { id: 'report-1', messageId: 'm-5', reportedBy: 'Karthik Subramaniam', reason: 'Off-topic spam', resolved: false },
  { id: 'report-2', messageId: 'm-6', reportedBy: 'Priya Narayanan', reason: 'Incorrect information shared', resolved: false },
]

export const useChatStore = create(
  persist(
    (set, get) => ({
      messages: seedMessages,
      mutedMemberIds: [],
      removedMemberIds: [],
      reports: SEED_REPORTS,

      sendMessage: (senderId, senderName, text) =>
        set((state) => ({
          messages: [
            ...state.messages,
            {
              id: `m-${Date.now()}`,
              senderId,
              senderName,
              text,
              date: new Date().toISOString().slice(0, 10),
              time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
            },
          ],
        })),

      toggleMute: (memberId) =>
        set((state) => ({
          mutedMemberIds: state.mutedMemberIds.includes(memberId)
            ? state.mutedMemberIds.filter((id) => id !== memberId)
            : [...state.mutedMemberIds, memberId],
        })),
      isMuted: (memberId) => get().mutedMemberIds.includes(memberId),

      removeMessage: (messageId) =>
        set((state) => ({ messages: state.messages.filter((m) => m.id !== messageId) })),
      removeMember: (memberId) =>
        set((state) => ({ removedMemberIds: [...state.removedMemberIds, memberId] })),
      resolveReport: (reportId) =>
        set((state) => ({ reports: state.reports.map((r) => (r.id === reportId ? { ...r, resolved: true } : r)) })),
    }),
    { name: 'c3one-chat' },
  ),
)
