import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Bookmark, Flag, CheckCircle2, XCircle, MinusCircle } from 'lucide-react'
import { getTestById, getQuestionsForTest } from '@/data/mock/tests'
import { isAnswerCorrect } from '@/data/mock/questions'
import { useExamStore } from '@/store/examStore'
import { useBookmarkStore } from '@/store/bookmarkStore'
import { cn } from '@/utils/cn'

const FILTERS = ['All', 'Correct', 'Wrong', 'Unanswered', 'Marked']

// Deterministically synthesizes plausible responses for a completed mock test
// that has no live attempt recorded, so Answer Review always has something to show.
function synthesizeResponses(questions, result) {
  const responses = {}
  let correctLeft = result?.correct ?? 0
  let wrongLeft = result?.wrong ?? 0
  questions.forEach((q) => {
    if (correctLeft > 0) {
      responses[q.id] = q.correct ?? [q.answerRange?.[0]]
      correctLeft -= 1
    } else if (wrongLeft > 0) {
      if (q.type === 'numerical') responses[q.id] = String((q.answerRange?.[0] ?? 0) + 10)
      else responses[q.id] = q.options.find((o) => !q.correct.includes(o.key))?.key
      wrongLeft -= 1
    }
  })
  return responses
}

export default function AnswerReviewPage() {
  const { testId } = useParams()
  const test = getTestById(testId)
  const questions = useMemo(() => (test ? getQuestionsForTest(test) : []), [test])
  const { getAttempt } = useExamStore()
  const { isQuestionBookmarked, toggleQuestion } = useBookmarkStore()
  const [filter, setFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(questions[0]?.id)

  if (!test) return <div className="empty-state"><h2 className="heading-sm">Test not found</h2></div>

  const attempt = getAttempt(test.id)
  const responses = attempt?.responses && Object.keys(attempt.responses).length > 0
    ? attempt.responses
    : synthesizeResponses(questions, test.result)
  const marked = attempt?.markedForReview ?? []

  function statusOf(q) {
    const response = responses[q.id]
    if (response == null || response === '' || (Array.isArray(response) && response.length === 0)) return 'Unanswered'
    return isAnswerCorrect(q, response) ? 'Correct' : 'Wrong'
  }

  const filtered = questions.filter((q) => {
    if (filter === 'All') return true
    if (filter === 'Marked') return marked.includes(q.id)
    return statusOf(q) === filter
  })

  const selected = questions.find((q) => q.id === selectedId) ?? filtered[0]
  const selectedStatus = selected ? statusOf(selected) : null
  const selectedResponse = selected ? responses[selected.id] : null

  return (
    <div className="stack stack-lg">
      <div>
        <span className="text-caption">Answer Review</span>
        <h1 className="heading-lg">{test.title}</h1>
      </div>

      <div className="row row-gap-sm row-wrap">
        {FILTERS.map((f) => (
          <button key={f} className={cn('chip', filter === f && 'is-selected')} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className="review-layout">
        <div className="stack stack-sm review-layout__list">
          {filtered.map((q) => {
            const status = statusOf(q)
            return (
              <button
                key={q.id}
                className={cn('review-row', selected?.id === q.id && 'is-selected')}
                onClick={() => setSelectedId(q.id)}
              >
                {status === 'Correct' && <CheckCircle2 size={16} className="text-success" />}
                {status === 'Wrong' && <XCircle size={16} className="text-danger" />}
                {status === 'Unanswered' && <MinusCircle size={16} className="text-secondary" />}
                <span style={{ flex: 1 }}>Q{questions.indexOf(q) + 1}. {q.text.slice(0, 48)}{q.text.length > 48 ? '…' : ''}</span>
                {marked.includes(q.id) && <Flag size={14} className="text-primary" />}
              </button>
            )
          })}
          {filtered.length === 0 && <p className="text-secondary">No questions match this filter.</p>}
        </div>

        {selected && (
          <div className="card stack stack-lg review-layout__detail">
            <div className="row-between">
              <span className="text-caption">Question {questions.indexOf(selected) + 1} · {selected.sectionName}</span>
              <button
                className={cn('btn btn-icon', isQuestionBookmarked(selected.id) ? 'btn-primary' : 'btn-ghost')}
                onClick={() => toggleQuestion(selected.id)}
              >
                <Bookmark size={18} fill={isQuestionBookmarked(selected.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
            <p className="text-body" style={{ fontSize: 'var(--text-lg)' }}>{selected.text}</p>

            {selected.type === 'numerical' ? (
              <div className="stack stack-sm">
                <div className="row row-gap-md">
                  <span className="text-secondary">Your answer:</span>
                  <span className="text-mono">{selectedResponse ?? 'Not answered'}</span>
                </div>
                <div className="row row-gap-md">
                  <span className="text-secondary">Correct range:</span>
                  <span className="text-mono text-success">{selected.answerRange?.join(' – ')}</span>
                </div>
              </div>
            ) : (
              <div className="stack stack-sm">
                {selected.options.map((option) => {
                  const given = Array.isArray(selectedResponse) ? selectedResponse.includes(option.key) : selectedResponse === option.key
                  const isCorrectOption = selected.correct.includes(option.key)
                  let state = ''
                  if (isCorrectOption) state = 'is-correct'
                  else if (given) state = 'is-incorrect'
                  return (
                    <div key={option.key} className={cn('option-card', state)} style={{ cursor: 'default' }}>
                      <span className="option-card__badge">{option.key}</span>
                      <span style={{ flex: 1 }}>{option.text}</span>
                      {given && <span className="text-caption">Your answer</span>}
                    </div>
                  )
                })}
              </div>
            )}

            <div className={cn('card', selectedStatus === 'Correct' ? 'explanation-card--correct' : selectedStatus === 'Wrong' ? 'explanation-card--incorrect' : '')}>
              <span className="text-body" style={{ fontWeight: 700 }}>Explanation</span>
              <p className="text-secondary">{selected.explanation}</p>
            </div>

            <button className="text-secondary" style={{ textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}>
              Report an issue with this question
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
