import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Users, ArrowLeft } from 'lucide-react'
import { getTestById } from '@/data/mock/tests'
import { useExamStore } from '@/store/examStore'
import { scoreAttempt } from '@/utils/examScoring'
import { Button } from '@/components/ui/Button'

const RING_RADIUS = 42
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function buildResult(test, fromAttempt) {
  if (fromAttempt) {
    const accuracy = fromAttempt.correct + fromAttempt.wrong > 0
      ? Math.round((fromAttempt.correct / (fromAttempt.correct + fromAttempt.wrong)) * 1000) / 10
      : 0
    const percentage = Math.round((fromAttempt.score / test.totalMarks) * 100)
    return {
      score: fromAttempt.score,
      percentage,
      correct: fromAttempt.correct,
      wrong: fromAttempt.wrong,
      unanswered: fromAttempt.unanswered,
      timeTakenMinutes: fromAttempt.timeTakenMinutes,
      rank: test.result?.rank ?? 12,
      totalStudents: test.result?.totalStudents ?? 25,
      accuracy,
      sectionBreakdown: test.sections.map((section) => {
        const max = section.marksPerQuestion * section.questionIds.length
        return { name: section.name, max, scored: Math.round(max * (percentage / 100) * 10) / 10 }
      }),
    }
  }
  return test.result
}

export default function TestResultPage() {
  const { testId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const test = getTestById(testId)
  const attempt = useExamStore((s) => s.getAttempt(testId))

  if (!test) return <div className="empty-state"><h2 className="heading-sm">Test not found</h2></div>

  // Prefer router navigation state (the fast path straight off a submit),
  // but a persisted, submitted examStore attempt (survives a refresh, or
  // coming back to this route later from the test list) recomputes the same
  // result - only the static, never-attempted `test.result` mock fallback
  // means there is genuinely nothing to show.
  const recoveredFromAttempt = !location.state && attempt?.submitted
    ? {
        ...scoreAttempt(test, attempt.responses),
        timeTakenMinutes: Math.round((attempt.submittedAt - attempt.startedAt) / 60000),
      }
    : null
  const result = buildResult(test, location.state ?? recoveredFromAttempt)

  if (!result) {
    return (
      <div className="empty-state">
        <h2 className="heading-sm">No result available yet</h2>
        <Button onClick={() => navigate(`/app/tests/${test.id}/instructions`)}>View instructions</Button>
      </div>
    )
  }

  const passed = result.percentage >= 50
  const avgSecondsPerQuestion = test.sections.reduce((sum, s) => sum + s.questionIds.length, 0) > 0
    ? Math.round((result.timeTakenMinutes * 60) / test.sections.reduce((sum, s) => sum + s.questionIds.length, 0))
    : 0
  const fastestSection = result.sectionBreakdown?.length
    ? [...result.sectionBreakdown].sort((a, b) => b.scored / b.max - a.scored / a.max)[0]
    : null

  return (
    <>
      {/* ---------- MOBILE ---------- */}
      <div className="test-result-mobile mobile-only">
        <div className="test-result-mobile__hero">
          <div className="row row-gap-sm">
            <span className={passed ? 'status-badge status-badge--success' : 'status-badge status-badge--danger'}>
              {passed ? 'Passed' : 'Not passed'}
            </span>
            <span className="chip chip--rank text-mono">Rank #{result.rank} / {result.totalStudents}</span>
          </div>
          <h1 className="test-result-mobile__score">{result.score} / {test.totalMarks}</h1>
          <p className="text-secondary">{test.title} · Negative marking applied</p>
        </div>

        <div className="test-result-mobile__sheet">
          <div className="result-stat-grid result-stat-grid--3">
            <div className="result-stat result-stat--success"><span className="heading-sm text-mono">{result.correct}</span><span className="text-caption text-caption--plain">Correct</span></div>
            <div className="result-stat result-stat--danger"><span className="heading-sm text-mono">{result.wrong}</span><span className="text-caption text-caption--plain">Wrong</span></div>
            <div className="result-stat result-stat--neutral"><span className="heading-sm text-mono">{result.unanswered}</span><span className="text-caption text-caption--plain">Skipped</span></div>
          </div>

          {result.sectionBreakdown?.length > 0 && (
            <div className="card-flat stack stack-md">
              <h2 className="heading-sm">Section-wise breakdown</h2>
              {result.sectionBreakdown.map((section) => (
                <div key={section.name} className="result-section-bar">
                  <div className="result-section-bar__label">
                    <span>{section.name}</span>
                    <span className="text-mono text-caption--primary">{section.scored} / {section.max}</span>
                  </div>
                  <div className="result-section-bar__track">
                    <div
                      className="result-section-bar__fill"
                      style={{ '--fill': `${Math.min(100, (section.scored / section.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="result-metric-grid">
            <div className="result-metric">
              <span className="text-caption text-caption--plain">Accuracy</span>
              <p className="heading-sm text-mono">{result.accuracy}%</p>
            </div>
            <div className="result-metric">
              <span className="text-caption text-caption--plain">Time taken</span>
              <p className="heading-sm text-mono">{Math.round(result.timeTakenMinutes)}m</p>
            </div>
          </div>
        </div>

        <div className="test-result-mobile__footer">
          <Button fullWidth onClick={() => navigate(`/app/tests/${test.id}/review`)}>Review answers</Button>
        </div>
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="laptop-only stack stack-lg">
        <div className="row-between result-title-group">
          <div>
            <span className="text-caption text-caption--primary">
              {test.status === 'completed' ? test.scheduledLabel : 'Completed'}
            </span>
            <h1 className="heading-sm">{test.title} — Result</h1>
          </div>
          <Button onClick={() => navigate(`/app/tests/${test.id}/review`)}>Review answers</Button>
        </div>

        <div className="result-laptop-top">
          <section className="result-laptop-summary">
            <div className="result-laptop-ring">
              <svg viewBox="0 0 100 100" width="106" height="106">
                <circle cx="50" cy="50" r={RING_RADIUS} stroke="var(--color-primary-soft)" strokeWidth="9" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r={RING_RADIUS}
                  stroke="var(--color-primary)"
                  strokeWidth="9"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={RING_CIRCUMFERENCE - (Math.min(result.percentage, 100) / 100) * RING_CIRCUMFERENCE}
                />
              </svg>
              <div className="result-laptop-ring__value">
                <span className="heading-md text-mono">{result.score}</span>
                <span className="text-caption">/ {test.totalMarks}</span>
              </div>
            </div>
            <div>
              <span className={passed ? 'status-badge status-badge--success' : 'status-badge status-badge--danger'}>
                {passed ? 'Passed' : 'Not passed'}
              </span>
              <h2 className="heading-md">
                {passed ? 'Strong performance!' : 'Keep practicing!'}
              </h2>
              <p className="text-secondary">
                {result.correct} correct · {result.wrong} wrong · {result.unanswered} skipped
              </p>
            </div>
          </section>

          <section className="result-laptop-metrics">
            <div className="result-laptop-metric">
              <span className="text-caption text-caption--plain">Accuracy</span>
              <p className="result-laptop-metric__value result-laptop-metric__value--success">{result.accuracy}%</p>
              <span className="text-secondary">{result.correct} Correct · {result.wrong} Wrong</span>
            </div>
            <div className="result-laptop-metric">
              <span className="text-caption text-caption--plain">Batch Rank</span>
              <p className="result-laptop-metric__value result-laptop-metric__value--primary">#{result.rank}</p>
              <span className="text-secondary">Out of {result.totalStudents} students</span>
            </div>
            <div className="result-laptop-metric">
              <span className="text-caption text-caption--plain">Time Taken</span>
              <p className="result-laptop-metric__value">{Math.round(result.timeTakenMinutes)}m</p>
              <span className="text-secondary">of {test.durationMinutes}m allotted</span>
            </div>
          </section>
        </div>

        <div className="result-laptop-bottom">
          <section className="card stack stack-md">
            <h3 className="heading-sm">Section-wise score breakdown</h3>
            <div className="stack stack-md">
              {result.sectionBreakdown?.map((section) => (
                <div key={section.name} className="result-section-bar">
                  <div className="result-section-bar__label">
                    <span>{section.name}</span>
                    <span className="text-mono text-caption--primary">
                      {section.scored} / {section.max} ({Math.round((section.scored / section.max) * 100)}%)
                    </span>
                  </div>
                  <div className="result-section-bar__track">
                    <div
                      className="result-section-bar__fill"
                      style={{ '--fill': `${Math.min(100, (section.scored / section.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card stack stack-md">
            <h3 className="heading-sm">Time analysis</h3>
            <div className="stack stack-sm">
              <div className="result-time-row">
                <span className="text-secondary">Avg. time per question</span>
                <span>{Math.floor(avgSecondsPerQuestion / 60)}m {avgSecondsPerQuestion % 60}s</span>
              </div>
              <div className="result-time-row">
                <span className="text-secondary">Fastest section</span>
                <span>{fastestSection?.name ?? '—'}</span>
              </div>
              <div className="result-time-row">
                <span className="text-secondary">Time taken</span>
                <span>{Math.round(result.timeTakenMinutes)}m of {test.durationMinutes}m</span>
              </div>
            </div>
          </section>
        </div>

        <div className="row row-gap-md row-center">
          <button type="button" className="exam-text-link exam-text-link--muted" onClick={() => navigate('/app/leaderboard')}>
            <Users size={14} /> View leaderboard
          </button>
          <button type="button" className="exam-text-link" onClick={() => navigate('/app/tests')}>
            <ArrowLeft size={14} /> Back to tests
          </button>
        </div>
      </div>
    </>
  )
}
