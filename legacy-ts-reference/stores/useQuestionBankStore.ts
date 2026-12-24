import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Question } from '@/types'
import { faculty, questions as seedQuestions } from '@/data'
import { generateId } from '@/utils/id'
import { useAdminSettingsStore } from './useAdminSettingsStore'

function resolveApprovalStatusForNewQuestion(createdBy: string): Question['approvalStatus'] {
  const { autoApproveQuestions } = useAdminSettingsStore.getState().settings
  if (!autoApproveQuestions) return 'pending'
  const creator = faculty.find((f) => f.id === createdBy)
  const isSeniorFaculty = creator?.designation.toLowerCase().includes('senior') ?? false
  return isSeniorFaculty ? 'approved' : 'pending'
}

interface QuestionBankState {
  questions: Question[]
  hydrated: boolean
  hydrateSeed: () => void
  createQuestion: (question: Omit<Question, 'id' | 'createdAt' | 'approvalStatus'>) => string
  updateQuestion: (id: string, patch: Partial<Question>) => void
  deleteQuestion: (id: string) => void
  duplicateQuestion: (id: string) => void
  setApprovalStatus: (id: string, status: Question['approvalStatus']) => void
}

export const useQuestionBankStore = create<QuestionBankState>()(
  persist(
    (set, get) => ({
      questions: [],
      hydrated: false,

      hydrateSeed: () => {
        if (get().hydrated) return
        set({ questions: seedQuestions, hydrated: true })
      },

      createQuestion: (question) => {
        const id = generateId('q')
        const approvalStatus = resolveApprovalStatusForNewQuestion(question.createdBy)
        set((s) => ({ questions: [{ ...question, id, approvalStatus, createdAt: new Date().toISOString() }, ...s.questions] }))
        return id
      },

      updateQuestion: (id, patch) =>
        set((s) => ({ questions: s.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)) })),

      deleteQuestion: (id) => set((s) => ({ questions: s.questions.filter((q) => q.id !== id) })),

      duplicateQuestion: (id) =>
        set((s) => {
          const original = s.questions.find((q) => q.id === id)
          if (!original) return s
          return {
            questions: [{ ...original, id: generateId('q'), approvalStatus: 'draft', createdAt: new Date().toISOString() }, ...s.questions],
          }
        }),

      setApprovalStatus: (id, status) =>
        set((s) => ({ questions: s.questions.map((q) => (q.id === id ? { ...q, approvalStatus: status } : q)) })),
    }),
    {
      name: 'c3one:question-bank',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
