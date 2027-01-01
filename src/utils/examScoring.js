import { getQuestionsForTest } from '@/data/mock/tests'
import { isAnswerCorrect } from '@/data/mock/questions'

// Scores a completed attempt's responses against a test's questions. Shared
// between TestPlayerPage (scoring at the moment of submit, for the
// navigation-state fast path) and TestResultPage (recomputing the same
// result from the persisted examStore attempt, e.g. after a refresh where
// router navigation state has been lost).
export function scoreAttempt(test, responses) {
  const allQuestions = getQuestionsForTest(test)
  let score = 0
  let correct = 0
  let wrong = 0
  let unanswered = 0
  allQuestions.forEach((q) => {
    const r = responses[q.id]
    if (r == null || r === '' || (Array.isArray(r) && r.length === 0)) {
      unanswered += 1
      return
    }
    if (isAnswerCorrect(q, r)) {
      score += q.marks
      correct += 1
    } else {
      score -= q.negativeMarks
      wrong += 1
    }
  })
  return { score: Math.round(score * 100) / 100, correct, wrong, unanswered }
}
