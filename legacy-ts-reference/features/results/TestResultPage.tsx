import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, Clock, ListChecks, Percent, Target, Trophy, XCircle } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { ChartContainer } from '@/components/charts/ChartContainer'
import { AccuracyDonutChart } from '@/components/charts/AccuracyDonutChart'
import { SubjectProgressChart } from '@/components/charts/SubjectProgressChart'
import { getAttemptById, getResultByAttempt } from '@/data/results'
import { getTestById } from '@/data/tests'
import { useExamStore } from '@/stores/useExamStore'
import { formatSecondsAsClock } from '@/utils/format'
import { ROUTES } from '@/constants/routes'

export function TestResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>()
  const navigate = useNavigate()
  const liveResult = useExamStore((s) => (attemptId ? s.getResult(attemptId) : undefined))
  const result = liveResult ?? (attemptId ? getResultByAttempt(attemptId) : undefined)
  const attempt = attemptId ? getAttemptById(attemptId) : undefined
  const test = result ? getTestById(result.testId) : undefined

  if (!result || !test) {
    return (
      <PageContainer>
        <EmptyState icon={ListChecks} title="Result not available" description="This test attempt could not be found." />
      </PageContainer>
    )
  }

  const donutData = [
    { name: 'Correct', value: result.correctCount, color: 'var(--success)' },
    { name: 'Incorrect', value: result.incorrectCount, color: 'var(--danger)' },
    { name: 'Unattempted', value: result.unattemptedCount, color: 'var(--state-not-visited)' },
  ]

  const subjectChartData = result.subjectAnalysis.map((s) => ({
    subjectId: s.subjectId,
    subjectName: s.subjectName,
    completionPercent: Math.round((s.marksScored / Math.max(s.maxMarks, 1)) * 100),
    accuracy: s.accuracy,
  }))

  return (
    <PageContainer>
      <div className="result-hero">
        <div className="result-hero-score">
          <p className="result-hero-score-value">
            {result.score}/{result.maxMarks}
          </p>
          <p className="result-hero-score-label">{test.title}</p>
        </div>
        <div className="result-hero-stats">
          <div className="result-hero-stat">
            <strong>{result.percentage}%</strong>
            <span>Percentage</span>
          </div>
          <div className="result-hero-stat">
            <strong>#{result.rank}</strong>
            <span>Rank / {result.totalParticipants}</span>
          </div>
          <div className="result-hero-stat">
            <strong>{result.percentile}</strong>
            <span>Percentile</span>
          </div>
          <div className="result-hero-stat">
            <strong>{result.accuracy}%</strong>
            <span>Accuracy</span>
          </div>
        </div>
      </div>

      <div className="grid-responsive-4">
        <div className="stat-card">
          <div>
            <p className="stat-card-value">{result.correctCount}</p>
            <p className="stat-card-label">Correct Answers</p>
          </div>
          <div className="stat-card-icon-wrap" data-tone="success">
            <CheckCircle2 className="stat-card-icon" />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <p className="stat-card-value">{result.incorrectCount}</p>
            <p className="stat-card-label">Incorrect Answers</p>
          </div>
          <div className="stat-card-icon-wrap" data-tone="danger">
            <XCircle className="stat-card-icon" />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <p className="stat-card-value">-{result.negativeMarks.toFixed(2)}</p>
            <p className="stat-card-label">Negative Marks</p>
          </div>
          <div className="stat-card-icon-wrap" data-tone="warning">
            <Percent className="stat-card-icon" />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <p className="stat-card-value">{formatSecondsAsClock(result.timeTakenSeconds)}</p>
            <p className="stat-card-label">Time Taken</p>
          </div>
          <div className="stat-card-icon-wrap" data-tone="info">
            <Clock className="stat-card-icon" />
          </div>
        </div>
      </div>

      <div className="split-layout">
        <ChartContainer title="Subject-wise Performance" height={Math.max(220, subjectChartData.length * 40)}>
          <SubjectProgressChart data={subjectChartData} />
        </ChartContainer>
        <ChartContainer title="Answer Distribution" height={240}>
          <AccuracyDonutChart data={donutData} centerLabel="Accuracy" centerValue={`${result.accuracy}%`} />
        </ChartContainer>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <p className="dashboard-card-title">Difficulty-wise Analysis</p>
          <Target className="dashboard-card-icon" />
        </div>
        <div className="table-container">
          <table className="ui-table">
            <thead>
              <tr>
                <th>Difficulty</th>
                <th>Correct</th>
                <th>Incorrect</th>
                <th>Unattempted</th>
              </tr>
            </thead>
            <tbody>
              {result.difficultyAnalysis.map((d) => (
                <tr key={d.difficulty}>
                  <td>{d.difficulty.charAt(0).toUpperCase() + d.difficulty.slice(1)}</td>
                  <td>{d.correct}</td>
                  <td>{d.incorrect}</td>
                  <td>{d.unattempted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card-footer">
        <Button variant="ghost" onClick={() => navigate(ROUTES.student.tests)}>
          Back to Tests
        </Button>
        <div className="table-toolbar-filters">
          <Trophy className="ui-button-icon" />
          <Button onClick={() => attemptId && navigate(ROUTES.student.resultsReview(attemptId))} disabled={!attempt}>
            Review Answers
          </Button>
        </div>
      </div>
    </PageContainer>
  )
}
