import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { EmptyState } from '@/components/common/EmptyState'
import { DifficultyBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { getQuestionById } from '@/data'
import { usePracticeStore } from '@/stores/usePracticeStore'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'

export function PracticeSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const session = usePracticeStore((s) => (sessionId ? s.getSession(sessionId) : undefined))
  const goToIndex = usePracticeStore((s) => s.goToIndex)
  const selectOption = usePracticeStore((s) => s.selectOption)
  const setNumericalAnswer = usePracticeStore((s) => s.setNumericalAnswer)
  const checkAnswer = usePracticeStore((s) => s.checkAnswer)
  const toggleBookmark = usePracticeStore((s) => s.toggleBookmark)
  const createRetrySession = usePracticeStore((s) => s.createRetrySession)
  const [numericalInput, setNumericalInput] = useState('')

  if (!session) {
    return (
      <PageContainer>
        <EmptyState title="Practice session not found" />
      </PageContainer>
    )
  }

  const questionId = session.questionIds[session.currentIndex]
  const question = getQuestionById(questionId)
  const answer = session.answers[questionId]

  if (!question || !answer) {
    return (
      <PageContainer>
        <EmptyState title="Question not found" />
      </PageContainer>
    )
  }

  const answeredCount = Object.values(session.answers).filter((a) => a.isChecked).length
  const correctCount = Object.values(session.answers).filter((a) => a.isChecked && a.isCorrect).length
  const isLast = session.currentIndex === session.questionIds.length - 1
  const isMulti = question.type === 'msq'

  function handleOptionClick(optionId: string) {
    if (answer.isChecked) return
    selectOption(session!.id, questionId, optionId, isMulti)
  }

  function handleCheck() {
    if (question!.type === 'numerical') {
      setNumericalAnswer(session!.id, questionId, Number(numericalInput))
    }
    checkAnswer(session!.id, questionId)
  }

  function handleNext() {
    if (isLast) {
      navigate(ROUTES.student.practice)
    } else {
      goToIndex(session!.id, session!.currentIndex + 1)
      setNumericalInput('')
    }
  }

  function handleRetryIncorrect() {
    const retryId = createRetrySession(session!.id, `${session!.label} (Retry)`)
    if (retryId) {
      navigate(ROUTES.student.practiceSession(retryId))
    } else {
      toast.info('No incorrect answers to retry — great job!')
    }
  }

  return (
    <PageContainer>
      <div className="practice-shell">
        <div className="practice-progress-bar">
          <span className="practice-question-counter">
            Question {session.currentIndex + 1} of {session.questionIds.length}
          </span>
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${((session.currentIndex + 1) / session.questionIds.length) * 100}%` }}
            />
          </div>
          <span className="practice-question-counter">
            {correctCount}/{answeredCount} correct
          </span>
        </div>

        <div className="ui-card">
          <div className="question-meta-row">
            <DifficultyBadge difficulty={question.difficulty} />
            {question.previousYear && (
              <Badge tone="info">
                {question.previousYear.exam} {question.previousYear.year}
              </Badge>
            )}
            <Badge>
              {question.marks} mark{question.marks > 1 ? 's' : ''} &middot; -{question.negativeMarks.toFixed(2)}
            </Badge>
          </div>

          <p className="question-statement">{question.statement}</p>
          {question.assertionText && <p className="question-statement">{question.assertionText}</p>}
          {question.reasonText && <p className="question-statement">{question.reasonText}</p>}

          {question.type === 'numerical' ? (
            <Input
              placeholder="Enter your numerical answer"
              value={numericalInput}
              disabled={answer.isChecked}
              onChange={(e) => setNumericalInput(e.target.value)}
            />
          ) : (
            <div className="form-section">
              {question.options?.map((option) => {
                const selected = answer.selectedOptionIds.includes(option.id)
                const isCorrectOption = question.correctOptionIds?.includes(option.id)
                return (
                  <button
                    key={option.id}
                    className="answer-option"
                    data-selected={selected && !answer.isChecked ? 'true' : undefined}
                    data-correct={answer.isChecked && isCorrectOption ? 'true' : undefined}
                    data-incorrect={answer.isChecked && selected && !isCorrectOption ? 'true' : undefined}
                    onClick={() => handleOptionClick(option.id)}
                    disabled={answer.isChecked}
                  >
                    <span className="answer-option-marker">{option.id.toUpperCase()}</span>
                    <span>{option.text}</span>
                    {answer.isChecked && isCorrectOption && <CheckCircle2 className="answer-option-result-icon" />}
                    {answer.isChecked && selected && !isCorrectOption && <XCircle className="answer-option-result-icon" />}
                  </button>
                )
              })}
            </div>
          )}

          {answer.isChecked && (
            <div className="explanation-panel">
              <span className="explanation-panel-title">{answer.isCorrect ? 'Correct!' : 'Explanation'}</span>
              <p>{question.explanation}</p>
            </div>
          )}

          <div className="card-footer">
            <div className="table-toolbar-filters">
              <Button variant="ghost" size="sm" onClick={() => toggleBookmark(session.id, questionId)}>
                {answer.isBookmarked ? <BookmarkCheck className="ui-button-icon" /> : <Bookmark className="ui-button-icon" />}
                Bookmark
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.student.feedback)}>
                <Flag className="ui-button-icon" />
                Report
              </Button>
            </div>
            {!answer.isChecked ? (
              <Button onClick={handleCheck}>Check Answer</Button>
            ) : (
              <Button onClick={handleNext}>{isLast ? 'Finish Session' : 'Next Question'}</Button>
            )}
          </div>
        </div>

        <div className="practice-toolbar">
          <Button
            variant="ghost"
            disabled={session.currentIndex === 0}
            onClick={() => goToIndex(session.id, session.currentIndex - 1)}
          >
            <ChevronLeft className="ui-button-icon" />
            Previous
          </Button>
          <Button variant="outline" onClick={handleRetryIncorrect}>
            <RotateCcw className="ui-button-icon" />
            Retry Incorrect
          </Button>
          <Button variant="ghost" disabled={isLast} onClick={() => goToIndex(session.id, session.currentIndex + 1)}>
            Next
            <ChevronRight className="ui-button-icon" />
          </Button>
        </div>
      </div>
    </PageContainer>
  )
}
