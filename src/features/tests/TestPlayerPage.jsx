import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Flag, X, LayoutGrid } from 'lucide-react'
import { getTestById, getQuestionsForTest } from '@/data/mock/tests'
import { useExamStore } from '@/store/examStore'
import { Button } from '@/components/ui/Button'
import { useDismissableOverlay } from '@/utils/useDismissableOverlay'
import { scoreAttempt } from '@/utils/examScoring'
import { cn } from '@/utils/cn'

function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

export default function TestPlayerPage() {
  const { testId } = useParams()
  const navigate = useNavigate()
  const test = getTestById(testId)
  const allQuestions = useMemo(() => (test ? getQuestionsForTest(test) : []), [test])
  const { getAttempt, startAttempt, visit, setResponse, clearResponse, toggleMarkForReview, submitAttempt, getRemainingSeconds } = useExamStore()

  const [activeSection, setActiveSection] = useState(test?.sections[0]?.id)
  const [index, setIndex] = useState(0)
  const [remaining, setRemaining] = useState(null)
  const [showPalette, setShowPalette] = useState(false)
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false)
  const hasCountedDown = useRef(false)
  const paletteDialogRef = useDismissableOverlay(showPalette, () => setShowPalette(false))
  const submitDialogRef = useDismissableOverlay(showSubmitConfirm, () => setShowSubmitConfirm(false))

  useEffect(() => {
    if (test && !getAttempt(test.id)) {
      startAttempt(test.id, test.durationMinutes)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test?.id])

  const sectionQuestions = allQuestions.filter((q) => q.sectionId === activeSection)
  const question = sectionQuestions[index]
  const attempt = test ? getAttempt(test.id) : null

  useEffect(() => {
    if (!test) return
    const tick = () => {
      const value = getRemainingSeconds(test.id)
      if (value > 0) hasCountedDown.current = true
      setRemaining(value)
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test?.id])

  useEffect(() => {
    if (question && test) visit(test.id, question.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id])

  useEffect(() => {
    if (remaining === 0 && hasCountedDown.current && attempt && !attempt.submitted && test) {
      handleSubmit()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining])

  if (!test) return <div className="empty-state"><h2 className="heading-sm">Test not found</h2></div>
  if (!attempt) return null

  const response = attempt.responses[question?.id]

  function statusFor(q) {
    if (attempt.markedForReview.includes(q.id)) return 'marked'
    if (attempt.responses[q.id] != null && attempt.responses[q.id] !== '') return 'answered'
    if (attempt.visited.includes(q.id)) return 'visited'
    return 'unvisited'
  }

  function selectOption(key) {
    if (question.type === 'msq') {
      const arr = Array.isArray(response) ? response : []
      setResponse(test.id, question.id, arr.includes(key) ? arr.filter((k) => k !== key) : [...arr, key])
    } else {
      setResponse(test.id, question.id, key)
    }
  }

  function goToQuestion(qIndex, sectionId = activeSection) {
    if (sectionId !== activeSection) setActiveSection(sectionId)
    setIndex(qIndex)
    setShowPalette(false)
  }

  function saveAndNext() {
    if (index + 1 < sectionQuestions.length) {
      setIndex(index + 1)
    } else {
      const sectionIdx = test.sections.findIndex((s) => s.id === activeSection)
      if (sectionIdx + 1 < test.sections.length) {
        setActiveSection(test.sections[sectionIdx + 1].id)
        setIndex(0)
      }
    }
  }

  function handleSubmit() {
    submitAttempt(test.id)
    const { score, correct, wrong, unanswered } = scoreAttempt(test, attempt.responses)
    navigate(`/app/tests/${test.id}/result`, {
      state: {
        score,
        correct,
        wrong,
        unanswered,
        timeTakenMinutes: test.durationMinutes - Math.round(remaining / 60),
      },
      replace: true,
    })
  }

  const isLowTime = remaining <= 300

  const palette = (
    <div className="exam-palette">
      <span className="text-caption">Legend</span>
      <div className="exam-palette__legend">
        <span className="exam-palette__legend-item"><i className="exam-dot exam-dot--answered" /> Answered</span>
        <span className="exam-palette__legend-item"><i className="exam-dot exam-dot--unvisited" /> Not answered</span>
        <span className="exam-palette__legend-item"><i className="exam-dot exam-dot--marked" /> Marked</span>
        <span className="exam-palette__legend-item"><i className="exam-dot exam-dot--visited" /> Not visited</span>
      </div>
      {test.sections.map((section) => (
        <div key={section.id} className="stack stack-sm">
          <span className="text-caption">{section.name}</span>
          <div className="exam-palette__grid">
            {allQuestions
              .filter((q) => q.sectionId === section.id)
              .map((q, i) => (
                <button
                  key={q.id}
                  className={cn(
                    'exam-palette__cell',
                    `exam-palette__cell--${statusFor(q)}`,
                    q.id === question?.id && 'is-current',
                  )}
                  onClick={() => goToQuestion(i, section.id)}
                >
                  {i + 1}
                </button>
              ))}
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="exam-player">
      <div className="exam-topbar">
        <span className="text-body text-strong laptop-only">{test.title}</span>
        <div className="exam-topbar__sections row row-gap-sm">
          {test.sections.map((s) => (
            <button
              key={s.id}
              className={cn('chip', activeSection === s.id && 'is-selected')}
              onClick={() => { setActiveSection(s.id); setIndex(0) }}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="exam-topbar__actions row row-gap-md">
          <span className={cn('exam-timer text-mono', isLowTime && 'exam-timer--low')}>{formatTime(remaining)}</span>
          <button type="button" className="btn btn-icon btn-secondary mobile-only" aria-label="Question palette" onClick={() => setShowPalette(true)}>
            <LayoutGrid size={18} strokeWidth={1.75} />
          </button>
          <Button variant="danger" size="sm" onClick={() => setShowSubmitConfirm(true)}>Submit Test</Button>
        </div>
      </div>

      <div className="exam-body">
        <div className="exam-question-area stack stack-lg">
          <div className="row-between row-wrap">
            <span className="chip chip--primary">Question {index + 1} of {sectionQuestions.length}</span>
            <span className="chip">
              +{question?.marks} marks{question?.negativeMarks > 0 && ` / -${question.negativeMarks} wrong`}
            </span>
          </div>

          <p className="text-body question-text">{question?.text}</p>

          <div className="stack stack-sm">
            {question?.type === 'numerical' ? (
              <input
                className="input text-mono numerical-answer-input"
                placeholder="Enter numeric answer"
                value={response ?? ''}
                onChange={(e) => setResponse(test.id, question.id, e.target.value)}
              />
            ) : (
              question?.options.map((option) => {
                const isSelected = Array.isArray(response) ? response.includes(option.key) : response === option.key
                return (
                  <button
                    key={option.key}
                    className={cn('option-card', isSelected && 'is-selected')}
                    onClick={() => selectOption(option.key)}
                  >
                    <span className="option-card__badge">{option.key}</span>
                    <span className="option-card__label">{option.text}</span>
                  </button>
                )
              })
            )}
          </div>

          <div className="exam-text-actions row-between">
            <button
              type="button"
              className={cn('exam-text-link', attempt.markedForReview.includes(question?.id) && 'is-active')}
              onClick={() => toggleMarkForReview(test.id, question.id)}
            >
              <Flag size={14} strokeWidth={1.75} /> {attempt.markedForReview.includes(question?.id) ? 'Marked for review' : 'Mark for review'}
            </button>
            <button type="button" className="exam-text-link exam-text-link--muted" onClick={() => clearResponse(test.id, question.id)}>
              Clear response
            </button>
          </div>

          <div className="exam-bottom-bar">
            <Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</Button>
            <Button onClick={saveAndNext}>Save and next</Button>
          </div>
        </div>

        <div className="exam-palette-panel laptop-only">{palette}</div>
      </div>

      {showPalette && (
        <div className="modal-overlay mobile-only" onClick={() => setShowPalette(false)}>
          <div
            ref={paletteDialogRef}
            className="sheet-content sheet-content--bottom"
            role="dialog"
            aria-modal="true"
            aria-labelledby="question-palette-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row-between sheet-header-row">
              <h3 id="question-palette-title" className="heading-sm">Question palette</h3>
              <button className="btn btn-icon btn-ghost" onClick={() => setShowPalette(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            {palette}
          </div>
        </div>
      )}

      {showSubmitConfirm && (
        <div className="modal-overlay" onClick={() => setShowSubmitConfirm(false)}>
          <div
            ref={submitDialogRef}
            className="modal-content modal-content--sm stack stack-md"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="submit-test-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="submit-test-title" className="heading-sm">Submit test?</h3>
            <p className="text-secondary">
              You have answered {Object.keys(attempt.responses).length} of {allQuestions.length} questions. This cannot be undone.
            </p>
            <div className="row row-gap-md row-end">
              <Button variant="secondary" onClick={() => setShowSubmitConfirm(false)}>Keep working</Button>
              <Button variant="danger" onClick={handleSubmit}>Submit</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
