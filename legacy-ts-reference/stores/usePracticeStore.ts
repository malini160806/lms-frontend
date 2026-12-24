import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { isAnswerCorrect } from '@/utils/scoring'

export interface PracticeAnswer {
  questionId: string
  selectedOptionIds: string[]
  numericalValue?: number
  isChecked: boolean
  isCorrect: boolean
  isBookmarked: boolean
}

export interface PracticeSession {
  id: string
  questionIds: string[]
  currentIndex: number
  answers: Record<string, PracticeAnswer>
  startedAt: string
  subjectId?: string
  chapterId?: string
  topicId?: string
  label: string
}

interface PracticeState {
  sessions: Record<string, PracticeSession>
  createSession: (params: { questionIds: string[]; label: string; subjectId?: string; chapterId?: string; topicId?: string }) => string
  getSession: (sessionId: string) => PracticeSession | undefined
  goToIndex: (sessionId: string, index: number) => void
  selectOption: (sessionId: string, questionId: string, optionId: string, multi: boolean) => void
  setNumericalAnswer: (sessionId: string, questionId: string, value: number) => void
  checkAnswer: (sessionId: string, questionId: string) => void
  toggleBookmark: (sessionId: string, questionId: string) => void
  createRetrySession: (sessionId: string, label: string) => string | undefined
}

function emptyAnswer(questionId: string): PracticeAnswer {
  return { questionId, selectedOptionIds: [], isChecked: false, isCorrect: false, isBookmarked: false }
}

export const usePracticeStore = create<PracticeState>()(
  persist(
    (set, get) => ({
      sessions: {},

      createSession: ({ questionIds, label, subjectId, chapterId, topicId }) => {
        const id = `practice-${Date.now()}`
        const answers: Record<string, PracticeAnswer> = {}
        questionIds.forEach((qId) => {
          answers[qId] = emptyAnswer(qId)
        })
        set((s) => ({
          sessions: {
            ...s.sessions,
            [id]: { id, questionIds, currentIndex: 0, answers, startedAt: new Date().toISOString(), subjectId, chapterId, topicId, label },
          },
        }))
        return id
      },

      getSession: (sessionId) => get().sessions[sessionId],

      goToIndex: (sessionId, index) =>
        set((s) => {
          const session = s.sessions[sessionId]
          if (!session) return s
          const clamped = Math.min(Math.max(0, index), session.questionIds.length - 1)
          return { sessions: { ...s.sessions, [sessionId]: { ...session, currentIndex: clamped } } }
        }),

      selectOption: (sessionId, questionId, optionId, multi) =>
        set((s) => {
          const session = s.sessions[sessionId]
          if (!session) return s
          const answer = session.answers[questionId] ?? emptyAnswer(questionId)
          let selectedOptionIds: string[]
          if (multi) {
            selectedOptionIds = answer.selectedOptionIds.includes(optionId)
              ? answer.selectedOptionIds.filter((id) => id !== optionId)
              : [...answer.selectedOptionIds, optionId]
          } else {
            selectedOptionIds = [optionId]
          }
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...session,
                answers: { ...session.answers, [questionId]: { ...answer, selectedOptionIds, isChecked: false } },
              },
            },
          }
        }),

      setNumericalAnswer: (sessionId, questionId, value) =>
        set((s) => {
          const session = s.sessions[sessionId]
          if (!session) return s
          const answer = session.answers[questionId] ?? emptyAnswer(questionId)
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...session,
                answers: { ...session.answers, [questionId]: { ...answer, numericalValue: value, isChecked: false } },
              },
            },
          }
        }),

      checkAnswer: (sessionId, questionId) =>
        set((s) => {
          const session = s.sessions[sessionId]
          if (!session) return s
          const answer = session.answers[questionId] ?? emptyAnswer(questionId)
          const isCorrect = isAnswerCorrect(questionId, {
            questionId,
            state: 'answered',
            selectedOptionIds: answer.selectedOptionIds,
            numericalValue: answer.numericalValue,
            timeSpentSeconds: 0,
          })
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...session,
                answers: { ...session.answers, [questionId]: { ...answer, isChecked: true, isCorrect } },
              },
            },
          }
        }),

      toggleBookmark: (sessionId, questionId) =>
        set((s) => {
          const session = s.sessions[sessionId]
          if (!session) return s
          const answer = session.answers[questionId] ?? emptyAnswer(questionId)
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...session,
                answers: { ...session.answers, [questionId]: { ...answer, isBookmarked: !answer.isBookmarked } },
              },
            },
          }
        }),

      createRetrySession: (sessionId, label) => {
        const session = get().sessions[sessionId]
        if (!session) return undefined
        const incorrectIds = session.questionIds.filter((qId) => {
          const a = session.answers[qId]
          return a?.isChecked && !a.isCorrect
        })
        if (incorrectIds.length === 0) return undefined
        return get().createSession({ questionIds: incorrectIds, label, subjectId: session.subjectId, chapterId: session.chapterId, topicId: session.topicId })
      },
    }),
    {
      name: 'c3one:practice',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
