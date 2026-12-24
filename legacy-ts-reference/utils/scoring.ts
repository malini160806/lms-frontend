import type { QuestionAttempt, SubjectAnalysis, Test, TestAttempt, TestResult } from '@/types'
import { subjects } from '@/data/courses'
import { getQuestionById } from '@/data/questions'
import { getAllQuestionIdsForTest } from '@/data/tests'

export function isQuestionAnswered(answer: QuestionAttempt | undefined) {
  return (
    !!answer &&
    (answer.state === 'answered' || answer.state === 'answered-marked-for-review') &&
    (answer.selectedOptionIds.length > 0 || answer.numericalValue !== undefined)
  )
}

export function isAnswerCorrect(questionId: string, answer: QuestionAttempt | undefined) {
  const question = getQuestionById(questionId)
  if (!question || !isQuestionAnswered(answer)) return false
  if (question.type === 'numerical' && question.numericalAnswer) {
    return (
      answer!.numericalValue !== undefined &&
      answer!.numericalValue >= question.numericalAnswer.min &&
      answer!.numericalValue <= question.numericalAnswer.max
    )
  }
  if (question.correctOptionIds) {
    const sel = [...answer!.selectedOptionIds].sort()
    const correct = [...question.correctOptionIds].sort()
    return sel.length === correct.length && sel.every((v, i) => v === correct[i])
  }
  return false
}

export function scoreAttempt(test: Test, attempt: TestAttempt): TestResult {
  let score = 0
  let correctCount = 0
  let incorrectCount = 0
  let unattemptedCount = 0
  let negativeMarks = 0
  const subjectMap = new Map<string, SubjectAnalysis>()

  getAllQuestionIdsForTest(test).forEach((qId) => {
    const question = getQuestionById(qId)
    if (!question) return
    const answer = attempt.answers[qId]
    const subject = subjects.find((s) => s.id === question.subjectId)
    const subjectName = subject?.name ?? 'General'
    if (!subjectMap.has(question.subjectId)) {
      subjectMap.set(question.subjectId, {
        subjectId: question.subjectId,
        subjectName,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
        marksScored: 0,
        maxMarks: 0,
        accuracy: 0,
      })
    }
    const sa = subjectMap.get(question.subjectId)!
    sa.maxMarks += question.marks

    if (!isQuestionAnswered(answer)) {
      unattemptedCount += 1
      sa.unattempted += 1
      return
    }

    if (isAnswerCorrect(qId, answer)) {
      score += question.marks
      correctCount += 1
      sa.correct += 1
      sa.marksScored += question.marks
    } else {
      score -= question.negativeMarks
      negativeMarks += question.negativeMarks
      incorrectCount += 1
      sa.incorrect += 1
      sa.marksScored -= question.negativeMarks
    }
  })

  subjectMap.forEach((sa) => {
    const attempted = sa.correct + sa.incorrect
    sa.accuracy = attempted > 0 ? Math.round((sa.correct / attempted) * 100) : 0
  })

  const totalAttempted = correctCount + incorrectCount
  const accuracy = totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0
  const maxMarks = test.totalMarks
  const percentage = maxMarks > 0 ? Math.round((score / maxMarks) * 1000) / 10 : 0

  return {
    id: `result-${attempt.id}`,
    attemptId: attempt.id,
    testId: test.id,
    studentId: attempt.studentId,
    score: Math.round(score * 100) / 100,
    maxMarks,
    percentage,
    accuracy,
    rank: 0,
    totalParticipants: 0,
    percentile: 0,
    correctCount,
    incorrectCount,
    unattemptedCount,
    negativeMarks: Math.round(negativeMarks * 100) / 100,
    timeTakenSeconds: Object.values(attempt.answers).reduce((sum, a) => sum + a.timeSpentSeconds, 0),
    subjectAnalysis: Array.from(subjectMap.values()),
    difficultyAnalysis: [
      { difficulty: 'easy', correct: Math.round(correctCount * 0.4), incorrect: Math.round(incorrectCount * 0.3), unattempted: Math.round(unattemptedCount * 0.2) },
      { difficulty: 'medium', correct: Math.round(correctCount * 0.4), incorrect: Math.round(incorrectCount * 0.4), unattempted: Math.round(unattemptedCount * 0.5) },
      { difficulty: 'hard', correct: Math.round(correctCount * 0.2), incorrect: Math.round(incorrectCount * 0.3), unattempted: Math.round(unattemptedCount * 0.3) },
    ],
    createdAt: attempt.submittedAt ?? attempt.startedAt,
  }
}
