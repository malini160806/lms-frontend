import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Flag, Menu, X } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { getQuestionById } from '@/data'
import { getAllQuestionIdsForTest, getTestById } from '@/data/tests'
import { useExamStore } from '@/stores/useExamStore'
import { formatSecondsAsClock } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import type { QuestionAttemptState } from '@/types'
import { toast } from '@/utils/toast'

const PALETTE_LABELS: Record<QuestionAttemptState, string> = {
  'not-visited': 'Not Visited',
  'not-answered': 'Not Answered',
  answered: 'Answered',
  'marked-for-review': 'Marked for Review',
  'answered-marked-for-review': 'Answered & Marked',
}

export function ExaminationPlayerPage() {
  const { testId, attemptId } = useParams<{ testId: string; attemptId: string }>()
  const navigate = useNavigate()
  const test = testId ? getTestById(testId) : undefined
  const attempt = useExamStore((s) => (attemptId ? s.getAttempt(attemptId) : undefined))
  const visitQuestion = useExamStore((s) => s.visitQuestion)
  const setCurrentQuestion = useExamStore((s) => s.setCurrentQuestion)
  const saveAnswer = useExamStore((s) => s.saveAnswer)
  const clearResponse = useExamStore((s) => s.clearResponse)
  const submitAttempt = useExamStore((s) => s.submitAttempt)

  const [numericalInput, setNumericalInput] = useState('')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false)
  const [remaining, setRemaining] = useState(0)

  const questionIds = useMemo(() => (test ? getAllQuestionIdsForTest(test) : []), [test])
  const currentQuestionId = attempt?.currentQuestionId ?? questionIds[0]
  const currentIndex = questionIds.indexOf(currentQuestionId ?? '')
  const question = currentQuestionId ? getQuestionById(currentQuestionId) : undefined
  const answer = attempt && currentQuestionId ? attempt.answers[currentQuestionId] : undefined

  const handleSubmit = useCallback(
    (auto = false) => {
      if (!test || !attempt) return
      const result = submitAttempt(test, attempt.id, auto)
      toast.success(auto ? 'Time is up! Test submitted automatically.' : 'Test submitted successfully!')
      navigate(ROUTES.student.results(result.attemptId))
    },
    [attempt, navigate, submitAttempt, test],
  )

  useEffect(() => {
    if (!attempt) return
    function tick() {
      const secondsLeft = Math.max(0, Math.round((new Date(attempt!.deadline).getTime() - Date.now()) / 1000))
      setRemaining(secondsLeft)
      if (secondsLeft <= 0) {
        handleSubmit(true)
      }
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [attempt, handleSubmit])

  useEffect(() => {
    if (attempt && currentQuestionId) {
      visitQuestion(attempt.id, currentQuestionId)
    }
  }, [attempt, currentQuestionId, visitQuestion])

  useEffect(() => {
    setNumericalInput(answer?.numericalValue !== undefined ? String(answer.numericalValue) : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionId])

  if (!test || !attempt || !question) {
    return (
      <div className="exam-shell">
        <EmptyState title="Examination not found" description="This test attempt could not be located." />
      </div>
    )
  }

  const isMulti = question.type === 'msq'

  function goTo(index: number) {
    const id = questionIds[index]
    if (id) setCurrentQuestion(attempt!.id, id)
  }

  function handleOptionClick(optionId: string) {
    if (!answer) return
    let selectedOptionIds: string[]
    if (isMulti) {
      selectedOptionIds = answer.selectedOptionIds.includes(optionId)
        ? answer.selectedOptionIds.filter((id) => id !== optionId)
        : [...answer.selectedOptionIds, optionId]
    } else {
      selectedOptionIds = [optionId]
    }
    const nextState: QuestionAttemptState = answer.state === 'marked-for-review' || answer.state === 'answered-marked-for-review'
      ? 'answered-marked-for-review'
      : 'answered'
    saveAnswer(attempt!.id, currentQuestionId!, { selectedOptionIds, state: nextState })
  }

  function handleNumericalChange(value: string) {
    setNumericalInput(value)
    if (value.trim() === '') {
      saveAnswer(attempt!.id, currentQuestionId!, { numericalValue: undefined, state: 'not-answered' })
    } else {
      saveAnswer(attempt!.id, currentQuestionId!, { numericalValue: Number(value), state: 'answered' })
    }
  }

  function handleSaveAndNext() {
    if (answer && answer.selectedOptionIds.length === 0 && answer.numericalValue === undefined && answer.state === 'not-visited') {
      saveAnswer(attempt!.id, currentQuestionId!, { state: 'not-answered' })
    }
    goTo(Math.min(currentIndex + 1, questionIds.length - 1))
  }

  function handleMarkForReview(andNext: boolean) {
    const hasAnswer = answer && (answer.selectedOptionIds.length > 0 || answer.numericalValue !== undefined)
    saveAnswer(attempt!.id, currentQuestionId!, { state: hasAnswer ? 'answered-marked-for-review' : 'marked-for-review' })
    if (andNext) goTo(Math.min(currentIndex + 1, questionIds.length - 1))
  }

  function handleClear() {
    clearResponse(attempt!.id, currentQuestionId!)
    setNumericalInput('')
  }

  const summary = {
    answered: Object.values(attempt.answers).filter((a) => a.state === 'answered' || a.state === 'answered-marked-for-review').length,
    notAnswered: Object.values(attempt.answers).filter((a) => a.state === 'not-answered').length,
    notVisited: Object.values(attempt.answers).filter((a) => a.state === 'not-visited').length,
    marked: Object.values(attempt.answers).filter((a) => a.state === 'marked-for-review' || a.state === 'answered-marked-for-review').length,
  }

  const paletteContent = (
    <>
      <div>
        <p className="card-title">Question Palette</p>
        <div className="question-palette-grid">
          {questionIds.map((id, idx) => {
            const qAnswer = attempt.answers[id]
            return (
              <button
                key={id}
                className="question-palette-button"
                data-state={qAnswer?.state ?? 'not-visited'}
                data-current={id === currentQuestionId ? 'true' : undefined}
                onClick={() => {
                  goTo(idx)
                  setPaletteOpen(false)
                }}
              >
                {idx + 1}
                {(qAnswer?.state === 'marked-for-review' || qAnswer?.state === 'answered-marked-for-review') && (
                  <span className="question-palette-button-review-dot" />
                )}
              </button>
            )
          })}
        </div>
      </div>
      <div className="question-palette-legend">
        {(Object.keys(PALETTE_LABELS) as QuestionAttemptState[]).map((state) => (
          <span className="question-palette-legend-item" key={state}>
            <span className="question-palette-legend-swatch" data-state={state}>
              {Object.values(attempt.answers).filter((a) => a.state === state).length}
            </span>
            {PALETTE_LABELS[state]}
          </span>
        ))}
      </div>
      <table className="section-summary-table">
        <tbody>
          <tr>
            <td>Answered</td>
            <td>{summary.answered}</td>
          </tr>
          <tr>
            <td>Not Answered</td>
            <td>{summary.notAnswered}</td>
          </tr>
          <tr>
            <td>Not Visited</td>
            <td>{summary.notVisited}</td>
          </tr>
          <tr>
            <td>Marked for Review</td>
            <td>{summary.marked}</td>
          </tr>
        </tbody>
      </table>
      <Button fullWidth variant="danger" onClick={() => setSubmitDialogOpen(true)}>
        Submit Test
      </Button>
    </>
  )

  return (
    <>
      <div className="exam-header">
        <div className="app-header-left">
          <button className="icon-button-circle hide-desktop" onClick={() => setPaletteOpen(true)} aria-label="Open question palette">
            <Menu className="ui-button-icon" />
          </button>
          <p className="exam-header-title">{test.title}</p>
        </div>
        <div className="exam-timer" data-urgent={remaining < 300 ? 'true' : undefined}>
          {formatSecondsAsClock(remaining)}
        </div>
      </div>

      <div className="exam-body">
        <div className="exam-question-area">
          <div className="exam-question-header">
            <span className="exam-question-number-badge">{currentIndex + 1}</span>
            <span className="exam-question-marks">
              +{question.marks} / -{question.negativeMarks.toFixed(2)} marks
            </span>
          </div>

          <p className="question-statement">{question.statement}</p>
          {question.assertionText && <p className="question-statement">{question.assertionText}</p>}
          {question.reasonText && <p className="question-statement">{question.reasonText}</p>}

          {question.type === 'numerical' ? (
            <input
              className="exam-numerical-input"
              placeholder="Enter numerical answer"
              value={numericalInput}
              onChange={(e) => handleNumericalChange(e.target.value)}
            />
          ) : (
            <div className="form-section">
              {question.options?.map((option) => (
                <button
                  key={option.id}
                  className="answer-option"
                  data-selected={answer?.selectedOptionIds.includes(option.id) ? 'true' : undefined}
                  onClick={() => handleOptionClick(option.id)}
                >
                  <span className="answer-option-marker">{option.id.toUpperCase()}</span>
                  <span>{option.text}</span>
                </button>
              ))}
            </div>
          )}

          <div className="exam-action-bar">
            <div className="exam-action-bar-group">
              <Button variant="ghost" disabled={currentIndex === 0} onClick={() => goTo(currentIndex - 1)}>
                Previous
              </Button>
              <Button variant="outline" onClick={handleClear}>
                Clear Response
              </Button>
            </div>
            <div className="exam-action-bar-group">
              <Button variant="secondary" onClick={() => handleMarkForReview(true)}>
                <Flag className="ui-button-icon" />
                Mark &amp; Next
              </Button>
              <Button onClick={handleSaveAndNext}>{currentIndex === questionIds.length - 1 ? 'Save' : 'Save & Next'}</Button>
            </div>
          </div>
        </div>

        <div className="exam-palette-panel">{paletteContent}</div>
      </div>

      <Sheet open={paletteOpen} onOpenChange={setPaletteOpen}>
        <SheetContent side="right">
          <button className="ui-dialog-close" onClick={() => setPaletteOpen(false)} aria-label="Close">
            <X className="ui-button-icon" />
          </button>
          {paletteContent}
        </SheetContent>
      </Sheet>

      <AlertDialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Examination?</AlertDialogTitle>
            <AlertDialogDescription>
              Once submitted, you cannot make further changes. Please review your summary below.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="submit-confirm-summary">
            <div className="submit-confirm-summary-item">
              <strong>{summary.answered}</strong>
              <span>Answered</span>
            </div>
            <div className="submit-confirm-summary-item">
              <strong>{summary.notAnswered + summary.notVisited}</strong>
              <span>Unattempted</span>
            </div>
            <div className="submit-confirm-summary-item">
              <strong>{summary.marked}</strong>
              <span>Marked for Review</span>
            </div>
            <div className="submit-confirm-summary-item">
              <strong>{formatSecondsAsClock(remaining)}</strong>
              <span>Time Remaining</span>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Continue Test</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleSubmit(false)}>Submit Now</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
