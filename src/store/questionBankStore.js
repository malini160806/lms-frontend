import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { questions } from '@/data/mock/questions'
import { testQuestions } from '@/data/mock/tests'

function seedBank() {
  const fromTopics = questions.map((q, i) => ({
    ...q,
    reviewStatus: i % 4 === 0 ? 'pending' : 'verified',
    published: i % 4 !== 0,
    examYear: 2024 + (i % 3),
    source: 'Topic practice bank',
    reviewerComment: '',
  }))
  const fromTests = testQuestions.map((q, i) => ({
    ...q,
    reviewStatus: i % 5 === 0 ? 'pending' : 'verified',
    published: i % 5 !== 0,
    examYear: 2023 + (i % 4),
    source: 'Mock test bank',
    reviewerComment: '',
    difficulty: 'medium',
  }))
  return [...fromTopics, ...fromTests]
}

export const useQuestionBankStore = create(
  persist(
    (set) => ({
      bank: seedBank(),

      updateQuestion: (id, patch) =>
        set((state) => ({ bank: state.bank.map((q) => (q.id === id ? { ...q, ...patch } : q)) })),
      duplicateQuestion: (id) =>
        set((state) => {
          const q = state.bank.find((item) => item.id === id)
          if (!q) return state
          return { bank: [...state.bank, { ...q, id: `${id}-copy-${Date.now()}`, reviewStatus: 'pending', published: false }] }
        }),
      deleteQuestion: (id) => set((state) => ({ bank: state.bank.filter((q) => q.id !== id) })),
      reviewQuestion: (id, status, comment) =>
        set((state) => ({
          bank: state.bank.map((q) =>
            q.id === id ? { ...q, reviewStatus: status, published: status === 'verified', reviewerComment: comment ?? q.reviewerComment } : q,
          ),
        })),
    }),
    { name: 'c3one-question-bank' },
  ),
)
