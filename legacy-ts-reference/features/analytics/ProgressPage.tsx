import { useMemo } from 'react'
import { Award, Clock, Flame, TrendingDown, TrendingUp } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { ChartContainer } from '@/components/charts/ChartContainer'
import { WeeklyActivityChart } from '@/components/charts/WeeklyActivityChart'
import { SubjectProgressChart } from '@/components/charts/SubjectProgressChart'
import { PerformanceLineChart } from '@/components/charts/PerformanceLineChart'
import { useAuthStore } from '@/stores/useAuthStore'
import { getStudentAnalytics } from '@/data/analytics'
import { truncate } from '@/utils/format'

export function ProgressPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const studentId = currentUser?.id ?? 'student-1'
  const analytics = useMemo(() => getStudentAnalytics(studentId), [studentId])

  const trendData = analytics.testPerformanceTrend.map((t) => ({ label: truncate(t.testName, 12), value: t.percentage }))

  return (
    <PageContainer>
      <PageHeader title="Progress & Analytics" description="Track your learning journey and identify areas to focus on." />

      <div className="grid-responsive-4">
        <StatCard label="Overall Progress" value={`${analytics.overallProgress}%`} icon={Award} tone="info" />
        <StatCard label="Study Streak" value={`${analytics.studyStreak} days`} icon={Flame} tone="warning" />
        <StatCard label="Total Study Hours" value={`${analytics.totalStudyHours} hrs`} icon={Clock} tone="success" />
        <StatCard
          label="Latest Test Score"
          value={analytics.testPerformanceTrend.length > 0 ? `${analytics.testPerformanceTrend.at(-1)?.percentage}%` : '—'}
          icon={TrendingUp}
        />
      </div>

      <div className="split-layout">
        <ChartContainer title="Weekly Learning Activity">
          <WeeklyActivityChart data={analytics.dailyActivity} />
        </ChartContainer>
        <ChartContainer title="Test Performance Trend">
          <PerformanceLineChart data={trendData} />
        </ChartContainer>
      </div>

      <ChartContainer title="Subject-wise Progress & Accuracy" height={Math.max(220, analytics.subjectProgress.length * 36)}>
        <SubjectProgressChart data={analytics.subjectProgress} />
      </ChartContainer>

      <div className="grid-responsive-2">
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <p className="dashboard-card-title">Strong Subjects</p>
            <TrendingUp className="dashboard-card-icon" />
          </div>
          <div className="form-section">
            {analytics.strongSubjects.map((name) => (
              <div className="activity-item" key={name}>
                <div className="activity-item-icon-wrap">
                  <TrendingUp className="ui-button-icon" />
                </div>
                <p className="activity-item-title">{name}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <p className="dashboard-card-title">Needs Improvement</p>
            <TrendingDown className="dashboard-card-icon" />
          </div>
          <div className="form-section">
            {analytics.weakSubjects.map((name) => (
              <div className="activity-item" key={name}>
                <div className="activity-item-icon-wrap">
                  <TrendingDown className="ui-button-icon" />
                </div>
                <p className="activity-item-title">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
