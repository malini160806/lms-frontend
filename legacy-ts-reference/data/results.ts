import type { QuestionAttempt, Test, TestAttempt } from '@/types'
import { scoreAttempt } from '@/utils/scoring'
import { getQuestionById } from './questions'
import { getAllQuestionIdsForTest, testAttempts, tests } from './tests'
import { students } from './users'

function buildAttempt(test: Test, studentId: string, performance: number, startedDaysAgo: number): TestAttempt {
  const qIds = getAllQuestionIdsForTest(test)
  const answers: Record<string, QuestionAttempt> = {}
  const startedAt = new Date('2026-12-22T09:00:00Z')
  startedAt.setDate(startedAt.getDate() - startedDaysAgo)
  const deadline = new Date(startedAt.getTime() + test.durationMinutes * 60 * 1000)

  qIds.forEach((qId, idx) => {
    const question = getQuestionById(qId)
    if (!question) return
    const roll = (idx * 13 + studentId.length * 7) % 100
    const threshold = performance * 100
    let state: QuestionAttempt['state']
    let selectedOptionIds: string[] = []
    let numericalValue: number | undefined

    if (roll < 8) {
      state = 'not-visited'
    } else if (roll < 15) {
      state = 'not-answered'
    } else if (roll < threshold) {
      state = idx % 9 === 0 ? 'answered-marked-for-review' : 'answered'
      if (question.type === 'numerical' && question.numericalAnswer) {
        numericalValue = Number(((question.numericalAnswer.min + question.numericalAnswer.max) / 2).toFixed(2))
      } else if (question.options && question.correctOptionIds) {
        selectedOptionIds = question.correctOptionIds
      }
    } else {
      state = idx % 11 === 0 ? 'marked-for-review' : 'answered'
      if (question.type === 'numerical' && question.numericalAnswer) {
        numericalValue = Number((question.numericalAnswer.min - 3).toFixed(2))
      } else if (question.options) {
        const wrongOption = question.options.find((o) => !question.correctOptionIds?.includes(o.id))
        if (wrongOption) selectedOptionIds = [wrongOption.id]
      }
    }

    answers[qId] = {
      questionId: qId,
      state,
      selectedOptionIds,
      numericalValue,
      timeSpentSeconds: 40 + (idx % 6) * 20,
    }
  })

  return {
    id: `attempt-${test.id}-${studentId}`,
    testId: test.id,
    studentId,
    startedAt: startedAt.toISOString(),
    deadline: deadline.toISOString(),
    submittedAt: deadline.toISOString(),
    status: 'submitted',
    answers,
  }
}

export const testResults = [] as ReturnType<typeof scoreAttempt>[]

// Student-1's (the demo account's) test history across the last ~2 months - a steady
// improvement from rough early attempts to confident recent scores, with two tests
// (Environmental Engineering subject test, Full Length Mock 3) left unattempted so
// the Test List page still shows some "available" tests.
const STUDENT1_HISTORY: { testId: string; performance: number; daysAgo: number }[] = [
  { testId: 'test-chapter-subj-1-ch-1', performance: 0.55, daysAgo: 58 },
  { testId: 'test-chapter-subj-1-ch-2', performance: 0.6, daysAgo: 52 },
  { testId: 'test-subject-subj-1', performance: 0.58, daysAgo: 46 },
  { testId: 'test-pyq-2023', performance: 0.5, daysAgo: 40 },
  { testId: 'test-subject-subj-2', performance: 0.65, daysAgo: 34 },
  { testId: 'test-chapter-subj-1-ch-3', performance: 0.7, daysAgo: 29 },
  { testId: 'test-full-1', performance: 0.68, daysAgo: 24 },
  { testId: 'test-subject-subj-3', performance: 0.74, daysAgo: 18 },
  { testId: 'test-subject-subj-4', performance: 0.78, daysAgo: 13 },
  { testId: 'test-full-2', performance: 0.8, daysAgo: 9 },
  { testId: 'test-subject-subj-5', performance: 0.83, daysAgo: 5 },
  { testId: 'test-pyq-2024', performance: 0.86, daysAgo: 2 },
]

STUDENT1_HISTORY.forEach(({ testId, performance, daysAgo }) => {
  const test = tests.find((t) => t.id === testId)
  if (!test) return
  const attempt = buildAttempt(test, 'student-1', performance, daysAgo)
  testAttempts.push(attempt)
  testResults.push(scoreAttempt(test, attempt))
})

// generate peer attempts for every test student-1 has taken, so rank/percentile and
// admin-side results analytics reflect a real batch of participants rather than a
// single test attempted by one student.
const peerPool = students.slice(1, 25)
STUDENT1_HISTORY.forEach(({ testId, daysAgo }) => {
  const test = tests.find((t) => t.id === testId)
  if (!test) return
  peerPool.forEach((student, idx) => {
    const performance = 0.3 + ((idx * 11 + daysAgo * 3) % 60) / 100
    const attempt = buildAttempt(test, student.id, performance, daysAgo)
    testAttempts.push(attempt)
    testResults.push(scoreAttempt(test, attempt))
  })
})

// assign rank & percentile per test
tests.forEach((test) => {
  const results = testResults.filter((r) => r.testId === test.id).sort((a, b) => b.score - a.score)
  results.forEach((r, idx) => {
    r.rank = idx + 1
    r.totalParticipants = results.length
    r.percentile = results.length > 1 ? Math.round(((results.length - idx - 1) / (results.length - 1)) * 1000) / 10 : 100
  })
})

export function getResultsForStudent(studentId: string) {
  return testResults.filter((r) => r.studentId === studentId).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}
export function getResultByAttempt(attemptId: string) {
  return testResults.find((r) => r.attemptId === attemptId)
}
export function getAttemptById(attemptId: string) {
  return testAttempts.find((a) => a.id === attemptId)
}
export function getAttemptsForStudent(studentId: string) {
  return testAttempts.filter((a) => a.studentId === studentId)
}
