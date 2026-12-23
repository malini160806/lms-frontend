import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { QuestionAttempt, QuestionAttemptState, Test, TestAttempt, TestResult } from '@/types'
import { getAllQuestionIdsForTest } from '@/data/tests'
import { testResults } from '@/data/results'
import { scoreAttempt } from '@/utils/scoring'
import { generateId } from '@/utils/id'

interface ExamState {
  attempts: Record<string, TestAttempt>
  liveResults: Record<string, TestResult>
  startAttempt: (test: Test, studentId: string) => string
  getActiveAttemptForTest: (testId: string, studentId: string) => TestAttempt | undefined
  getAttempt: (attemptId: string) => TestAttempt | undefined
  setCurrentQuestion: (attemptId: string, questionId: string) => void
  visitQuestion: (attemptId: string, questionId: string) => void
  saveAnswer: (attemptId: string, questionId: string, patch: Partial<QuestionAttempt>) => void
  setAnswerState: (attemptId: string, questionId: string, state: QuestionAttemptState) => void
  clearResponse: (attemptId: string, questionId: string) => void
  addTimeSpent: (attemptId: string, questionId: string, seconds: number) => void
  submitAttempt: (test: Test, attemptId: string, auto?: boolean) => TestResult
  getResult: (attemptId: string) => TestResult | undefined
}

function emptyAnswer(questionId: string): QuestionAttempt {
  return { questionId, state: 'not-visited', selectedOptionIds: [], timeSpentSeconds: 0 }
}

export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      attempts: {},
      liveResults: {},

      startAttempt: (test, studentId) => {
        const existing = get().getActiveAttemptForTest(test.id, studentId)
        if (existing) return existing.id

        const id = generateId('attempt')
        const qIds = getAllQuestionIdsForTest(test)
        const answers: Record<string, QuestionAttempt> = {}
        qIds.forEach((qId) => {
          answers[qId] = emptyAnswer(qId)
        })
        const startedAt = new Date()
        const deadline = new Date(startedAt.getTime() + test.durationMinutes * 60 * 1000)

        const attempt: TestAttempt = {
          id,
          testId: test.id,
          studentId,
          startedAt: startedAt.toISOString(),
          deadline: deadline.toISOString(),
          status: 'in-progress',
          answers,
          currentQuestionId: qIds[0],
        }
        set((s) => ({ attempts: { ...s.attempts, [id]: attempt } }))
        return id
      },

      getActiveAttemptForTest: (testId, studentId) =>
        Object.values(get().attempts).find(
          (a) => a.testId === testId && a.studentId === studentId && a.status === 'in-progress',
        ),

      getAttempt: (attemptId) => get().attempts[attemptId],

      setCurrentQuestion: (attemptId, questionId) =>
        set((s) => {
          const attempt = s.attempts[attemptId]
          if (!attempt) return s
          return { attempts: { ...s.attempts, [attemptId]: { ...attempt, currentQuestionId: questionId } } }
        }),

      visitQuestion: (attemptId, questionId) =>
        set((s) => {
          const attempt = s.attempts[attemptId]
          if (!attempt) return s
          const answer = attempt.answers[questionId] ?? emptyAnswer(questionId)
          if (answer.state !== 'not-visited') return s
          return {
            attempts: {
              ...s.attempts,
              [attemptId]: {
                ...attempt,
                answers: { ...attempt.answers, [questionId]: { ...answer, state: 'not-answered' } },
              },
            },
          }
        }),

      saveAnswer: (attemptId, questionId, patch) =>
        set((s) => {
          const attempt = s.attempts[attemptId]
          if (!attempt) return s
          const answer = attempt.answers[questionId] ?? emptyAnswer(questionId)
          return {
            attempts: {
              ...s.attempts,
              [attemptId]: {
                ...attempt,
                answers: { ...attempt.answers, [questionId]: { ...answer, ...patch } },
              },
            },
          }
        }),

      setAnswerState: (attemptId, questionId, state) => {
        get().saveAnswer(attemptId, questionId, { state })
      },

      clearResponse: (attemptId, questionId) =>
        set((s) => {
          const attempt = s.attempts[attemptId]
          if (!attempt) return s
          const answer = attempt.answers[questionId] ?? emptyAnswer(questionId)
          return {
            attempts: {
              ...s.attempts,
              [attemptId]: {
                ...attempt,
                answers: {
                  ...attempt.answers,
                  [questionId]: { ...answer, state: 'not-answered', selectedOptionIds: [], numericalValue: undefined },
                },
              },
            },
          }
        }),

      addTimeSpent: (attemptId, questionId, seconds) =>
        set((s) => {
          const attempt = s.attempts[attemptId]
          if (!attempt) return s
          const answer = attempt.answers[questionId] ?? emptyAnswer(questionId)
          return {
            attempts: {
              ...s.attempts,
              [attemptId]: {
                ...attempt,
                answers: { ...attempt.answers, [questionId]: { ...answer, timeSpentSeconds: answer.timeSpentSeconds + seconds } },
              },
            },
          }
        }),

      submitAttempt: (test, attemptId, auto = false) => {
        const attempt = get().attempts[attemptId]
        if (!attempt) throw new Error('Attempt not found')
        const submitted: TestAttempt = {
          ...attempt,
          status: auto ? 'auto-submitted' : 'submitted',
          submittedAt: new Date().toISOString(),
        }
        const result = scoreAttempt(test, submitted)

        const peerResults = testResults.filter((r) => r.testId === test.id && r.studentId !== submitted.studentId)
        const allScores = [...peerResults.map((r) => r.score), result.score].sort((a, b) => b - a)
        result.rank = allScores.indexOf(result.score) + 1
        result.totalParticipants = allScores.length
        result.percentile =
          allScores.length > 1
            ? Math.round(((allScores.length - result.rank) / (allScores.length - 1)) * 1000) / 10
            : 100

        set((s) => ({
          attempts: { ...s.attempts, [attemptId]: submitted },
          liveResults: { ...s.liveResults, [attemptId]: result },
        }))
        return result
      },

      getResult: (attemptId) => get().liveResults[attemptId] ?? testResults.find((r) => r.attemptId === attemptId),
    }),
    {
      name: 'c3one:exam',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
