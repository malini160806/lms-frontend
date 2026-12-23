import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Bookmark, CheckCircle2, ChevronLeft, ChevronRight, Flag, XCircle } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getQuestionById } from '@/data'
import { getAttemptById } from '@/data/results'
import { getAllQuestionIdsForTest, getTestById } from '@/data/tests'
import { isAnswerCorrect, isQuestionAnswered } from '@/utils/scoring'
import { useBookmarkStore } from '@/stores/useBookmarkStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'

type FilterValue = 'all' | 'correct' | 'incorrect' | 'unattempted' | 'marked'

export function AnswerReviewPage() {
  const { attemptId } = useParams<{ attemptId: string }>()
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark)
  const [filter, setFilter] = useState<FilterValue>('all')
  const [index, setIndex] = useState(0)

  const attempt = attemptId ? getAttemptById(attemptId) : undefined
  const test = attempt ? getTestById(attempt.testId) : undefined
  const allQuestionIds = useMemo(() => (test ? getAllQuestionIdsForTest(test) : []), [test])

  const filteredIds = useMemo(() => {
    if (!attempt) return []
    return allQuestionIds.filter((qId) => {
      const answer = attempt.answers[qId]
      if (filter === 'all') return true
      if (filter === 'marked') return answer?.state === 'marked-for-review' || answer?.state === 'answered-marked-for-review'
      if (filter === 'unattempted') return !isQuestionAnswered(answer)
      if (filter === 'correct') return isQuestionAnswered(answer) && isAnswerCorrect(qId, answer)
      if (filter === 'incorrect') return isQuestionAnswered(answer) && !isAnswerCorrect(qId, answer)
      return true
    })
  }, [allQuestionIds, attempt, filter])

  if (!attempt || !test) {
    return (
      <PageContainer>
        <EmptyState title="Review not available" />
      </PageContainer>
    )
  }

  const questionId = filteredIds[Math.min(index, filteredIds.length - 1)]
  const question = questionId ? getQuestionById(questionId) : undefined
  const answer = questionId ? attempt.answers[questionId] : undefined
  const answered = isQuestionAnswered(answer)
  const correct = questionId ? isAnswerCorrect(questionId, answer) : false

  function handleFilterChange(value: string) {
    setFilter(value as FilterValue)
    setIndex(0)
  }

  return (
    <PageContainer>
      <div className="page-header">
        <div className="page-header-titles">
          <h1 className="text-page-title">Answer Review</h1>
          <p className="text-body">{test.title}</p>
        </div>
        <Button variant="ghost" onClick={() => navigate(ROUTES.student.results(attempt.id))}>
          Back to Result
        </Button>
      </div>

      <Tabs value={filter} onValueChange={handleFilterChange}>
        <TabsList variant="underline">
          <TabsTrigger value="all">All ({allQuestionIds.length})</TabsTrigger>
          <TabsTrigger value="correct">Correct</TabsTrigger>
          <TabsTrigger value="incorrect">Incorrect</TabsTrigger>
          <TabsTrigger value="unattempted">Unattempted</TabsTrigger>
          <TabsTrigger value="marked">Marked for Review</TabsTrigger>
        </TabsList>
      </Tabs>

      {!question ? (
        <EmptyState title="No questions match this filter" />
      ) : (
        <div className="ui-card">
          <div className="question-meta-row">
            <span className="practice-question-counter">
              Question {index + 1} of {filteredIds.length}
            </span>
            {answered ? (
              correct ? (
                <span className="status-badge" data-status="correct">
                  Correct
                </span>
              ) : (
                <span className="status-badge" data-status="incorrect">
                  Incorrect
                </span>
              )
            ) : (
              <span className="status-badge" data-status="unattempted">
                Unattempted
              </span>
            )}
          </div>

          <p className="question-statement">{question.statement}</p>

          <div className="form-section">
            {question.options?.map((option) => {
              const selected = answer?.selectedOptionIds.includes(option.id)
              const isCorrectOption = question.correctOptionIds?.includes(option.id)
              return (
                <div
                  key={option.id}
                  className="answer-option"
                  data-correct={isCorrectOption ? 'true' : undefined}
                  data-incorrect={selected && !isCorrectOption ? 'true' : undefined}
                >
                  <span className="answer-option-marker">{option.id.toUpperCase()}</span>
                  <span>{option.text}</span>
                  {isCorrectOption && <CheckCircle2 className="answer-option-result-icon" />}
                  {selected && !isCorrectOption && <XCircle className="answer-option-result-icon" />}
                </div>
              )
            })}
            {question.type === 'numerical' && (
              <p className="text-body">
                Your answer: {answer?.numericalValue ?? 'Not answered'} &middot; Correct range: {question.numericalAnswer?.min}–
                {question.numericalAnswer?.max}
              </p>
            )}
          </div>

          <div className="explanation-panel">
            <span className="explanation-panel-title">Explanation</span>
            <p>{question.explanation}</p>
          </div>

          <div className="card-footer">
            <div className="table-toolbar-filters">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  toggleBookmark({
                    studentId: currentUser?.id ?? 'student-1',
                    type: 'question',
                    refId: question.id,
                    title: question.statement.slice(0, 60),
                    subjectId: question.subjectId,
                  })
                  toast.success('Bookmark updated')
                }}
              >
                <Bookmark className="ui-button-icon" />
                Bookmark
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.student.feedback)}>
                <Flag className="ui-button-icon" />
                Report Issue
              </Button>
            </div>
            <div className="table-toolbar-filters">
              <Button variant="ghost" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
                <ChevronLeft className="ui-button-icon" />
                Previous
              </Button>
              <Button variant="ghost" disabled={index >= filteredIds.length - 1} onClick={() => setIndex((i) => i + 1)}>
                Next
                <ChevronRight className="ui-button-icon" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}
