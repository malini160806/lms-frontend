import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  Flag,
  GraduationCap,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { ChartContainer } from '@/components/charts/ChartContainer'
import { EnrollmentTrendChart } from '@/components/charts/EnrollmentTrendChart'
import { CourseCompletionChart } from '@/components/charts/CourseCompletionChart'
import { getAdminAnalytics } from '@/data/analytics'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { useQuestionBankStore } from '@/stores/useQuestionBankStore'
import { useTestAdminStore } from '@/stores/useTestAdminStore'
import { useFeedbackStore } from '@/stores/useFeedbackStore'
import { formatRelativeTime } from '@/utils/format'
import { ROUTES } from '@/constants/routes'

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const users = useUserAdminStore((s) => s.users)
  const courses = useAdminCatalogStore((s) => s.courses)
  const batches = useAdminCatalogStore((s) => s.batches)
  const questions = useQuestionBankStore((s) => s.questions)
  const tests = useTestAdminStore((s) => s.tests)
  const feedback = useFeedbackStore((s) => s.items)
  const analytics = useMemo(() => getAdminAnalytics(), [])

  const students = users.filter((u) => u.role === 'student')
  const faculty = users.filter((u) => u.role === 'faculty')
  const activeStudents = students.filter((u) => u.status === 'active')
  const activeBatches = batches.filter((b) => b.status === 'ongoing')
  const pendingReviews = questions.filter((q) => q.approvalStatus === 'pending')
  const publishedTests = tests.filter((t) => t.status === 'published')
  const openFeedback = feedback.filter((f) => f.status === 'open' || f.status === 'in-progress')

  const recentEnrollments = [...students]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 5)

  return (
    <PageContainer>
      <PageHeader
        title="Admin Dashboard"
        description="Platform-wide overview of students, courses, assessments and support activity."
      />

      <div className="admin-stat-grid">
        <StatCard label="Total Students" value={students.length} icon={Users} tone="info" />
        <StatCard label="Active Students" value={activeStudents.length} icon={Users} tone="success" />
        <StatCard label="Total Faculty" value={faculty.length} icon={GraduationCap} tone="default" />
        <StatCard label="Total Courses" value={courses.length} icon={BookOpen} tone="default" />
        <StatCard label="Active Batches" value={activeBatches.length} icon={Layers} tone="info" />
        <StatCard label="Total Questions" value={questions.length} icon={ClipboardList} tone="default" />
        <StatCard label="Published Tests" value={publishedTests.length} icon={ClipboardList} tone="success" />
        <StatCard label="Pending Reviews" value={pendingReviews.length} icon={ShieldCheck} tone="warning" />
        <StatCard label="Open Feedback" value={openFeedback.length} icon={Flag} tone="danger" />
        <StatCard label="Enrollments (14d)" value={analytics.enrollmentTrend.reduce((s, d) => s + d.count, 0)} icon={BarChart3} tone="info" />
      </div>

      <div className="split-layout">
        <div className="form-section">
          <ChartContainer title="Enrollment Trend" description="New student enrollments over the last 14 days">
            <EnrollmentTrendChart data={analytics.enrollmentTrend} />
          </ChartContainer>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Recent Enrollments</p>
              <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.admin.users)}>
                View all
              </Button>
            </div>
            {recentEnrollments.length === 0 ? (
              <EmptyState title="No students enrolled yet" />
            ) : (
              <div className="form-section">
                {recentEnrollments.map((student) => (
                  <div className="activity-item" key={student.id}>
                    <div className="activity-item-icon-wrap">
                      <Users className="ui-button-icon" />
                    </div>
                    <div>
                      <p className="activity-item-title">{student.name}</p>
                      <p className="activity-item-meta">
                        {student.email} &middot; Joined {formatRelativeTime(student.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="form-section">
          <ChartContainer title="Course Completion Rates" height={240}>
            <CourseCompletionChart data={analytics.courseCompletionRates} />
          </ChartContainer>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Needs Attention</p>
            </div>
            <div className="admin-activity-feed">
              <div className="activity-item">
                <div className="activity-item-icon-wrap">
                  <ShieldCheck className="ui-button-icon" />
                </div>
                <div>
                  <p className="activity-item-title">{pendingReviews.length} questions awaiting review</p>
                  <p className="activity-item-meta">Submitted by faculty, pending approval</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.admin.reviews)}>
                  Review
                </Button>
              </div>
              <div className="activity-item">
                <div className="activity-item-icon-wrap">
                  <Flag className="ui-button-icon" />
                </div>
                <div>
                  <p className="activity-item-title">{openFeedback.length} open feedback tickets</p>
                  <p className="activity-item-meta">Awaiting faculty or admin response</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.admin.feedback)}>
                  Open inbox
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
