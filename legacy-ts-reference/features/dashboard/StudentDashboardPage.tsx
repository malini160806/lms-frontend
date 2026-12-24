import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Clock,
  Flame,
  ListChecks,
  Megaphone,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { StatCard } from '@/components/common/StatCard'
import { WeeklyActivityChart } from '@/components/charts/WeeklyActivityChart'
import { SubjectProgressChart } from '@/components/charts/SubjectProgressChart'
import { ChartContainer } from '@/components/charts/ChartContainer'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCourseStore } from '@/stores/useCourseStore'
import { useNotificationStore } from '@/stores/useNotificationStore'
import { usePreferenceStore } from '@/stores/usePreferenceStore'
import { useAdminSettingsStore } from '@/stores/useAdminSettingsStore'
import { courses, getSubjectsByCourse } from '@/data'
import { getStudentAnalytics } from '@/data/analytics'
import { getResultsForStudent } from '@/data/results'
import { tests } from '@/data/tests'
import { dailyChallenges } from '@/data/engagement'
import { formatDate, formatRelativeTime } from '@/utils/format'
import { filterNotificationsByPreferences } from '@/utils/notifications'
import { ROUTES } from '@/constants/routes'
import type { StudentProfile } from '@/types'

export function StudentDashboardPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser) as StudentProfile | null
  const getCourseProgress = useCourseStore((s) => s.getCourseProgress)
  const getForUser = useNotificationStore((s) => s.getForUser)
  const notificationItems = useNotificationStore((s) => s.items)
  const allowDailyChallenges = useAdminSettingsStore((s) => s.settings.allowDailyChallenges)

  const studentId = currentUser?.id ?? 'student-1'
  const notificationPrefs = usePreferenceStore((s) => s.getNotificationPrefs(studentId))
  const enrolledCourse = courses.find((c) => c.id === currentUser?.courseIds?.[0]) ?? courses[0]
  const analytics = useMemo(() => getStudentAnalytics(studentId), [studentId])
  const recentResults = useMemo(() => getResultsForStudent(studentId).slice(0, 3), [studentId])
  const upcomingTests = useMemo(
    () => tests.filter((t) => t.status === 'published' && t.courseId === enrolledCourse?.id).slice(0, 3),
    [enrolledCourse?.id],
  )
  const todaysChallenge = allowDailyChallenges
    ? (dailyChallenges.find((c) => c.status === 'live') ?? dailyChallenges[dailyChallenges.length - 1])
    : undefined
  const notifications = useMemo(
    () => filterNotificationsByPreferences(getForUser(studentId), notificationPrefs).slice(0, 4),
    [getForUser, studentId, notificationItems, notificationPrefs],
  )
  const courseProgress = enrolledCourse ? getCourseProgress(studentId, enrolledCourse.id) : 0

  const firstName = currentUser?.name.split(' ')[0] ?? 'Student'
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <PageContainer>
      <div className="greeting-banner">
        <div>
          <p className="greeting-banner-title">
            {greeting}, {firstName}!
          </p>
          <p className="greeting-banner-subtitle">
            {enrolledCourse ? `Continue your preparation for ${enrolledCourse.examCategory}` : 'Let’s continue your preparation'}
          </p>
        </div>
        <div className="streak-pill">
          <Flame className="streak-pill-icon" />
          {currentUser?.studyStreak ?? 0} day streak
        </div>
      </div>

      <div className="quick-action-grid">
        <button className="quick-action-button" onClick={() => enrolledCourse && navigate(ROUTES.student.syllabus(enrolledCourse.id))}>
          <span className="quick-action-icon-wrap">
            <BookOpen className="ui-button-icon" />
          </span>
          <span className="quick-action-label">Continue Learning</span>
        </button>
        <button className="quick-action-button" onClick={() => navigate(ROUTES.student.practice)}>
          <span className="quick-action-icon-wrap">
            <Target className="ui-button-icon" />
          </span>
          <span className="quick-action-label">Practice Questions</span>
        </button>
        <button className="quick-action-button" onClick={() => navigate(ROUTES.student.tests)}>
          <span className="quick-action-icon-wrap">
            <ListChecks className="ui-button-icon" />
          </span>
          <span className="quick-action-label">Take a Test</span>
        </button>
        <button
          className="quick-action-button"
          onClick={() => navigate(ROUTES.student.dailyChallenge)}
          disabled={!allowDailyChallenges}
        >
          <span className="quick-action-icon-wrap">
            <Sparkles className="ui-button-icon" />
          </span>
          <span className="quick-action-label">Daily Challenge</span>
        </button>
      </div>

      <div className="grid-responsive-4">
        <StatCard label="Overall Progress" value={`${analytics.overallProgress}%`} icon={BookOpen} tone="info" />
        <StatCard label="Study Streak" value={`${analytics.studyStreak} days`} icon={Flame} tone="warning" />
        <StatCard label="Total Study Hours" value={`${analytics.totalStudyHours} hrs`} icon={Clock} tone="success" />
        <StatCard
          label="Latest Rank"
          value={recentResults[0] ? `#${recentResults[0].rank}` : '—'}
          icon={Trophy}
          tone="default"
        />
      </div>

      <div className="split-layout">
        <div className="form-section">
          <ChartContainer title="Weekly Learning Activity" description="Minutes studied over the last 7 days">
            <WeeklyActivityChart data={analytics.dailyActivity} />
          </ChartContainer>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Continue Learning</p>
              {enrolledCourse && (
                <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.student.courseDetail(enrolledCourse.id))}>
                  View course
                </Button>
              )}
            </div>
            {enrolledCourse ? (
              <>
                <p className="card-subtitle">{enrolledCourse.title}</p>
                <Progress value={courseProgress} />
                <div className="course-card-meta-row">
                  <span className="course-card-meta-item">{courseProgress}% complete</span>
                  <span className="course-card-meta-item">{getSubjectsByCourse(enrolledCourse.id).length} subjects</span>
                </div>
                <Button onClick={() => navigate(ROUTES.student.syllabus(enrolledCourse.id))}>Resume Learning</Button>
              </>
            ) : (
              <EmptyState title="No enrolled course" description="Browse courses to get started." />
            )}
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Recent Test Results</p>
              <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.student.tests)}>
                View all
              </Button>
            </div>
            {recentResults.length === 0 ? (
              <EmptyState title="No tests attempted yet" description="Take your first mock test to see results here." />
            ) : (
              <div className="form-section">
                {recentResults.map((result) => {
                  const test = tests.find((t) => t.id === result.testId)
                  return (
                    <div className="activity-item" key={result.id}>
                      <div className="activity-item-icon-wrap">
                        <ListChecks className="ui-button-icon" />
                      </div>
                      <div>
                        <p className="activity-item-title">{test?.title ?? 'Test'}</p>
                        <p className="activity-item-meta">
                          Scored {result.score}/{result.maxMarks} &middot; Rank #{result.rank} &middot; {formatDate(result.createdAt)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="hide-mobile"
                        onClick={() => navigate(ROUTES.student.results(result.attemptId))}
                      >
                        View
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="form-section">
          <ChartContainer title="Subject-wise Progress" height={240}>
            <SubjectProgressChart data={analytics.subjectProgress} />
          </ChartContainer>

          {todaysChallenge && (
            <div className="challenge-hero">
              <div className="dashboard-card-header">
                <Badge tone="brand">Today</Badge>
                <Sparkles className="ui-button-icon" />
              </div>
              <p className="challenge-hero-title">{todaysChallenge.title}</p>
              <p className="auth-showcase-text">{todaysChallenge.questionIds.length} questions &middot; {todaysChallenge.durationMinutes} min</p>
              <Button variant="secondary" onClick={() => navigate(ROUTES.student.dailyChallenge)}>
                Start Challenge
              </Button>
            </div>
          )}

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Upcoming Tests</p>
            </div>
            {upcomingTests.length === 0 ? (
              <EmptyState title="No upcoming tests" />
            ) : (
              <div className="form-section">
                {upcomingTests.map((test) => (
                  <div className="activity-item" key={test.id}>
                    <div className="activity-item-icon-wrap">
                      <ListChecks className="ui-button-icon" />
                    </div>
                    <div>
                      <p className="activity-item-title">{test.title}</p>
                      <p className="activity-item-meta">
                        {test.durationMinutes} min &middot; {test.totalMarks} marks
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Announcements</p>
              <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.student.notifications)}>
                View all
              </Button>
            </div>
            {notifications.length === 0 ? (
              <EmptyState title="No notifications" icon={Megaphone} />
            ) : (
              <div className="form-section">
                {notifications.map((n) => (
                  <div className="activity-item" key={n.id}>
                    <div className="activity-item-icon-wrap">
                      <Megaphone className="ui-button-icon" />
                    </div>
                    <div>
                      <p className="activity-item-title">{n.title}</p>
                      <p className="activity-item-meta">{formatRelativeTime(n.createdAt)}</p>
                    </div>
                    {!n.isRead && <StatusBadge status="open" />}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
