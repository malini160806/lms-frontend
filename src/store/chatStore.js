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
      isChatMutedForSelf: false,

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
      reportMessage: (messageId, reportedBy, reason) =>
        set((state) => ({
          reports: [...state.reports, { id: `report-${Date.now()}`, messageId, reportedBy, reason, resolved: false }],
        })),
      toggleChatMutedForSelf: () => set((state) => ({ isChatMutedForSelf: !state.isChatMutedForSelf })),

      // Only this account's own chat preferences - messages, reports and
      // removed-member state are shared batch-room data and correctly
      // persist across whoever is logged in, the same as a real chat room.
      resetPersonalPrefs: () => set({ mutedMemberIds: [], isChatMutedForSelf: false }),
    }),
    { name: 'c3one-chat' },
  ),
)
