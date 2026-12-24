import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Trophy, ListChecks, Users, ArrowLeft } from 'lucide-react'
import { getTestById } from '@/data/mock/tests'
import { ProgressRing } from '@/components/cards/ProgressRing'
import { Button } from '@/components/ui/Button'

export default function TestResultPage() {
  const { testId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const test = getTestById(testId)

  if (!test) return <div className="empty-state"><h2 className="heading-sm">Test not found</h2></div>

  const fromAttempt = location.state
  const result = fromAttempt
    ? {
        score: fromAttempt.score,
        percentage: Math.round((fromAttempt.score / test.totalMarks) * 100),
        correct: fromAttempt.correct,
        wrong: fromAttempt.wrong,
        unanswered: fromAttempt.unanswered,
        timeTakenMinutes: fromAttempt.timeTakenMinutes,
        rank: test.result?.rank ?? 12,
        totalStudents: test.result?.totalStudents ?? 25,
        accuracy: fromAttempt.correct + fromAttempt.wrong > 0
          ? Math.round((fromAttempt.correct / (fromAttempt.correct + fromAttempt.wrong)) * 1000) / 10
          : 0,
      }
    : test.result

  if (!result) {
    return (
      <div className="empty-state">
        <h2 className="heading-sm">No result available yet</h2>
        <Button onClick={() => navigate(`/app/tests/${test.id}/instructions`)}>View instructions</Button>
      </div>
    )
  }

  const passed = result.percentage >= 50

  return (
    <div className="topic-result stack stack-lg">
      <div className="card stack stack-lg text-center" style={{ alignItems: 'center' }}>
        {passed && <Trophy size={32} className="text-warning" />}
        <ProgressRing percent={Math.max(0, result.percentage)} size={140} label="Score" />
        <div>
          <h1 className="heading-lg">{test.title}</h1>
          <p className="text-secondary">
            {result.score} / {test.totalMarks} marks · {passed ? 'Passed' : 'Below passing marks'}
          </p>
        </div>

        <div className="result-stat-grid">
          <div className="result-stat result-stat--success"><span className="heading-md">{result.correct}</span><span className="text-caption">Correct</span></div>
          <div className="result-stat result-stat--danger"><span className="heading-md">{result.wrong}</span><span className="text-caption">Wrong</span></div>
          <div className="result-stat result-stat--neutral"><span className="heading-md">{result.unanswered}</span><span className="text-caption">Skipped</span></div>
        </div>

        <div className="row row-gap-md row-wrap row-center" style={{ width: '100%' }}>
          <div className="result-stat result-stat--neutral" style={{ flex: 1 }}><span className="heading-sm">{result.accuracy}%</span><span className="text-caption">Accuracy</span></div>
          <div className="result-stat result-stat--neutral" style={{ flex: 1 }}><span className="heading-sm">{Math.round(result.timeTakenMinutes)}m</span><span className="text-caption">Time taken</span></div>
        </div>

        <span className="chip chip--primary"><Users size={14} /> Rank #{result.rank} of {result.totalStudents}</span>

        <Button fullWidth onClick={() => navigate(`/app/tests/${test.id}/review`)}>
          <ListChecks size={16} /> Review answers
        </Button>
        <div className="row row-gap-md row-center">
          <button type="button" className="exam-text-link exam-text-link--muted" onClick={() => navigate('/app/leaderboard')}>View leaderboard</button>
          <button type="button" className="exam-text-link" onClick={() => navigate('/app/tests')}>
            <ArrowLeft size={14} /> Back to tests
          </button>
        </div>
      </div>
    </div>
  )
}
