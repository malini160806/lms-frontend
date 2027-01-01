import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Bookmark, Flag, ChevronRight, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react'
import { getQuestionsByTopic, isAnswerCorrect } from '@/data/mock/questions'
import { QUESTION_TYPE_ORDER, QUESTION_TYPE_LABELS } from '@/constants/questionTypes'
import { getAllTopics } from '@/data/mock/subjects'
import { useBookmarkStore } from '@/store/bookmarkStore'
import { usePracticeStore } from '@/store/practiceStore'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

export default function PracticeQuestionPage() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const questions = useMemo(() => getQuestionsByTopic(topicId), [topicId])
  const topic = useMemo(() => getAllTopics().find((t) => t.id === topicId), [topicId])
  const { isQuestionBookmarked, toggleQuestion } = useBookmarkStore()
  const recordAttempt = usePracticeStore((s) => s.recordAttempt)

  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState(null)
  const [checked, setChecked] = useState(false)
  const [markedForReview, setMarkedForReview] = useState([])
  const [results, setResults] = useState([])

  const question = questions[index]
  const total = questions.length

  if (!question) {
    return (
      <div className="empty-state">
        <h2 className="heading-sm">No questions available for this topic yet</h2>
        <Button onClick={() => navigate('/app/syllabus')}>Back to syllabus</Button>
      </div>
    )
  }

  function selectOption(key) {
    if (checked) return
    if (question.type === 'msq') {
      setResponse((prev) => {
        const arr = Array.isArray(prev) ? prev : []
        return arr.includes(key) ? arr.filter((k) => k !== key) : [...arr, key]
      })
    } else {
      setResponse(key)
    }
  }

  function checkAnswer() {
    setChecked(true)
    const correct = isAnswerCorrect(question, response)
    setResults((prev) => [...prev.filter((r) => r.questionId !== question.id), { questionId: question.id, correct, response }])
  }

  // Moving to a question you've already checked should show your locked-in
  // answer and its correct/incorrect feedback again, not a blank slate -
  // otherwise "Prev" (or "Next" back to one you reviewed) looks like it
  // erased your answer even though it's still recorded in `results`.
  function goToIndex(newIndex) {
    const targetQuestion = questions[newIndex]
    const prior = results.find((r) => r.questionId === targetQuestion.id)
    setIndex(newIndex)
    setResponse(prior ? prior.response : null)
    setChecked(!!prior)
  }

  function goNext() {
    if (index + 1 < total) {
      goToIndex(index + 1)
    } else {
      finish()
    }
  }

  function goPrevious() {
    if (index > 0) {
      goToIndex(index - 1)
    }
  }

  function finish() {
    const correctCount = results.filter((r) => r.correct).length
    const percent = Math.round((correctCount / total) * 100)
    recordAttempt(topicId, percent)
    navigate(`/app/practice/${topicId}/result`, {
      state: { total, correctCount, percent, topicName: topic?.name, timeTakenMinutes: Math.max(2, total * 1.2) },
    })
  }

  const bookmarked = isQuestionBookmarked(question.id)
  const answerCorrect = checked && isAnswerCorrect(question, response)
  const isMarked = markedForReview.includes(question.id)

  function toggleMark() {
    setMarkedForReview((prev) => (prev.includes(question.id) ? prev.filter((id) => id !== question.id) : [...prev, question.id]))
  }

  const questionCard = (
    <div className="card stack stack-lg">
      <p className="text-body question-text">{question.text}</p>

      <div className="stack stack-sm">
        {question.type === 'numerical' ? (
          <input
            className="input text-mono numerical-answer-input"
            placeholder="Enter numeric answer"
            value={response ?? ''}
            disabled={checked}
            onChange={(e) => setResponse(e.target.value)}
          />
        ) : (
          question.options.map((option) => {
            const isSelected = Array.isArray(response) ? response.includes(option.key) : response === option.key
            const isCorrectOption = question.correct.includes(option.key)
            let state = ''
            if (checked) {
              if (isCorrectOption) state = 'is-correct'
              else if (isSelected) state = 'is-incorrect'
            } else if (isSelected) {
              state = 'is-selected'
            }
            return (
              <button
                key={option.key}
                className={cn('option-card', state)}
                onClick={() => selectOption(option.key)}
                disabled={checked}
              >
                <span className="option-card__badge">{option.key}</span>
                <span className="option-card__label">{option.text}</span>
                {checked && isCorrectOption && <CheckCircle2 size={18} className="text-success" />}
                {checked && isSelected && !isCorrectOption && <XCircle size={18} className="text-danger" />}
              </button>
            )
          })
        )}
      </div>

      {checked && (
        <div className={cn('card', answerCorrect ? 'explanation-card--correct' : 'explanation-card--incorrect')}>
          <div className="row row-gap-sm explanation-card__header">
            {answerCorrect ? <CheckCircle2 size={18} className="text-success" /> : <XCircle size={18} className="text-danger" />}
            <span className="text-body explanation-card__title">{answerCorrect ? 'Correct!' : 'Not quite'}</span>
          </div>
          <p className="text-secondary">{question.explanation}</p>
          {question.formula && <div className="reader-formula text-mono explanation-card__formula">{question.formula}</div>}
        </div>
      )}

      <div className="exam-text-actions row-between">
        <button type="button" className={cn('exam-text-link', isMarked && 'is-active')} onClick={toggleMark}>
          <Flag size={14} strokeWidth={1.75} /> {isMarked ? 'Marked for review' : 'Mark for review'}
        </button>
        <div className="row row-gap-sm">
          <button type="button" className="btn btn-secondary btn-sm" onClick={goPrevious} disabled={index === 0}>Prev</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={goNext} disabled={!checked || index + 1 >= total}>Next</button>
        </div>
      </div>
    </div>
  )

  const checkOrNextBar = !checked ? (
    <Button
      fullWidth
      onClick={checkAnswer}
      disabled={response == null || (Array.isArray(response) && response.length === 0) || response === ''}
    >
      Check answer
    </Button>
  ) : (
    <Button fullWidth onClick={goNext}>
      {index + 1 < total ? 'Next question' : 'Finish'} <ChevronRight size={16} />
    </Button>
  )

  return (
    <>
      {/* ---------- MOBILE ---------- */}
      <div className="practice-mobile mobile-only">
        <header className="practice-mobile__hero">
          <div className="row-between">
            <button type="button" className="btn btn-icon btn-secondary" aria-label="Back" onClick={() => navigate(-1)}>
              <ArrowLeft size={18} strokeWidth={1.75} />
            </button>
            <span className="chip chip--primary">Q {index + 1} / {total}</span>
            <button
              className={cn('btn btn-icon btn-secondary', bookmarked && 'is-active')}
              onClick={() => toggleQuestion(question.id)}
              aria-label="Bookmark"
            >
              <Bookmark size={18} strokeWidth={1.75} fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
          <h1 className="heading-sm">Practice &middot; {topic?.name}</h1>
          <div role="tablist" aria-label="Question type" className="segmented-control practice-qtype-toggle">
            {QUESTION_TYPE_ORDER.map((type) => (
              <span
                key={type}
                role="tab"
                aria-selected={type === question.type}
                className={cn('segmented-control__option', type === question.type && 'is-active')}
              >
                {QUESTION_TYPE_LABELS[type]}
              </span>
            ))}
          </div>
        </header>
        <main className="practice-mobile__sheet">{questionCard}</main>
        <footer className="practice-mobile__footer">{checkOrNextBar}</footer>
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="practice-layout laptop-only">
        <div className="practice-main stack stack-lg">
          <div className="row-between">
            <div>
              <span className="text-caption">{topic?.name}</span>
              <h1 className="heading-sm">Question {index + 1} of {total}</h1>
            </div>
            <button
              className={cn('btn btn-icon', bookmarked ? 'btn-primary' : 'btn-ghost')}
              onClick={() => toggleQuestion(question.id)}
              aria-label="Bookmark"
            >
              <Bookmark size={18} strokeWidth={1.75} fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="onboarding-progress-track">
            <div className="onboarding-progress-fill" style={{ '--progress': `${((index + 1) / total) * 100}%` }} />
          </div>

          {questionCard}
          {checkOrNextBar}
        </div>
      </div>
    </>
  )
}
