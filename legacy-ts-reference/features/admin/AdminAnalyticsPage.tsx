import { useMemo } from 'react'
import { BarChart3, CheckCircle2, CircleHelp, FileQuestion, Flame } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { ChartContainer } from '@/components/charts/ChartContainer'
import { EnrollmentTrendChart } from '@/components/charts/EnrollmentTrendChart'
import { CourseCompletionChart } from '@/components/charts/CourseCompletionChart'
import { SubjectProgressChart } from '@/components/charts/SubjectProgressChart'
import { getAdminAnalytics } from '@/data/analytics'
import { testResults } from '@/data/results'
import { useQuestionBankStore } from '@/stores/useQuestionBankStore'
import { useSyllabusStore } from '@/stores/useSyllabusStore'

export function AdminAnalyticsPage() {
  const questions = useQuestionBankStore((s) => s.questions)
  const subjects = useSyllabusStore((s) => s.subjects)
  const analytics = useMemo(() => getAdminAnalytics(), [])

  const difficultyCounts = {
    easy: questions.filter((q) => q.difficulty === 'easy').length,
    medium: questions.filter((q) => q.difficulty === 'medium').length,
    hard: questions.filter((q) => q.difficulty === 'hard').length,
  }

  const subjectAccuracy = useMemo(() => {
    const totals = new Map<string, { sum: number; count: number }>()
    testResults.forEach((result) => {
      result.subjectAnalysis.forEach((sa) => {
        const entry = totals.get(sa.subjectId) ?? { sum: 0, count: 0 }
        entry.sum += sa.accuracy
        entry.count += 1
        totals.set(sa.subjectId, entry)
      })
    })
    return Array.from(totals.entries())
      .map(([subjectId, { sum, count }]) => {
        const subject = subjects.find((s) => s.id === subjectId)
        const avg = Math.round(sum / count)
        return { subjectId, subjectName: subject?.name ?? subjectId, completionPercent: avg, accuracy: avg }
      })
      .sort((a, b) => b.accuracy - a.accuracy)
      .slice(0, 8)
  }, [subjects])

  const totalAttempts = testResults.length
  const averageAccuracy = totalAttempts
    ? Math.round((testResults.reduce((sum, r) => sum + r.accuracy, 0) / totalAttempts) * 10) / 10
    : 0

  return (
    <PageContainer>
      <PageHeader title="Platform Analytics" description="Deep dive into enrollment, content and assessment performance trends." />

      <div className="grid-responsive-4">
        <StatCard label="Total Attempts" value={totalAttempts} icon={BarChart3} tone="info" />
        <StatCard label="Average Accuracy" value={`${averageAccuracy}%`} icon={CheckCircle2} tone="success" />
        <StatCard label="Total Questions" value={questions.length} icon={FileQuestion} tone="default" />
        <StatCard label="Pending Reviews" value={analytics.pendingReviews} icon={Flame} tone="warning" />
      </div>

      <div className="split-layout">
        <div className="form-section">
          <ChartContainer title="Enrollment Trend" description="New enrollments over the last 14 days">
            <EnrollmentTrendChart data={analytics.enrollmentTrend} />
          </ChartContainer>
          <ChartContainer title="Subject-wise Average Accuracy" description="Aggregated across all recorded test attempts" height={260}>
            <SubjectProgressChart data={subjectAccuracy} />
          </ChartContainer>
        </div>

        <div className="form-section">
          <ChartContainer title="Course Completion Rates" height={240}>
            <CourseCompletionChart data={analytics.courseCompletionRates} />
          </ChartContainer>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Question Difficulty Distribution</p>
              <CircleHelp className="dashboard-card-icon" />
            </div>
            <div className="admin-activity-feed">
              <div className="activity-item">
                <div className="activity-item-icon-wrap">
                  <FileQuestion className="ui-button-icon" />
                </div>
                <div>
                  <p className="activity-item-title">Easy</p>
                  <p className="activity-item-meta">{difficultyCounts.easy} questions</p>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-item-icon-wrap">
                  <FileQuestion className="ui-button-icon" />
                </div>
                <div>
                  <p className="activity-item-title">Medium</p>
                  <p className="activity-item-meta">{difficultyCounts.medium} questions</p>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-item-icon-wrap">
                  <FileQuestion className="ui-button-icon" />
                </div>
                <div>
                  <p className="activity-item-title">Hard</p>
                  <p className="activity-item-meta">{difficultyCounts.hard} questions</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
