import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart3, BookOpen, FileQuestion, Flag, GraduationCap, Layers, ShieldCheck, Users } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { StatCard } from '@/components/common/StatCard'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useFeedbackStore } from '@/stores/useFeedbackStore'
import { useQuestionBankStore } from '@/stores/useQuestionBankStore'
import { useContentStore } from '@/stores/useContentStore'
import { formatRelativeTime } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import type { FacultyProfile } from '@/types'

export function FacultyDashboardPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser) as FacultyProfile | null
  const courses = useAdminCatalogStore((s) => s.courses)
  const batches = useAdminCatalogStore((s) => s.batches)
  const questions = useQuestionBankStore((s) => s.questions)
  const materials = useContentStore((s) => s.materials)
  const feedback = useFeedbackStore((s) => s.items)

  const facultyId = currentUser?.id ?? 'faculty-1'
  const assignedCourses = courses.filter((c) => currentUser?.assignedCourseIds.includes(c.id))
  const assignedBatches = batches.filter((b) => currentUser?.assignedBatchIds.includes(b.id))
  const myQuestions = questions.filter((q) => q.createdBy === facultyId)
  const myPendingQuestions = myQuestions.filter((q) => q.approvalStatus === 'pending')
  const pendingContent = materials.filter((m) => m.reviewStatus === 'pending')
  const myFeedback = feedback.filter((f) => f.assignedFacultyId === facultyId && (f.status === 'open' || f.status === 'in-progress'))
  const totalStudents = assignedBatches.reduce((sum, b) => sum + b.studentIds.length, 0)

  const firstName = currentUser?.name.split(' ')[1] ?? currentUser?.name.split(' ')[0] ?? 'Faculty'
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'

  const recentFeedback = useMemo(() => myFeedback.slice(0, 4), [myFeedback])

  return (
    <PageContainer>
      <div className="greeting-banner">
        <div>
          <p className="greeting-banner-title">
            {greeting}, {firstName}!
          </p>
          <p className="greeting-banner-subtitle">{currentUser?.designation ?? 'Welcome to your faculty dashboard'}</p>
        </div>
      </div>

      <div className="quick-action-grid">
        <button className="quick-action-button" onClick={() => navigate(ROUTES.faculty.courses)}>
          <span className="quick-action-icon-wrap">
            <GraduationCap className="ui-button-icon" />
          </span>
          <span className="quick-action-label">My Courses</span>
        </button>
        <button className="quick-action-button" onClick={() => navigate(ROUTES.faculty.content)}>
          <span className="quick-action-icon-wrap">
            <BookOpen className="ui-button-icon" />
          </span>
          <span className="quick-action-label">Content Editor</span>
        </button>
        <button className="quick-action-button" onClick={() => navigate(ROUTES.faculty.questions)}>
          <span className="quick-action-icon-wrap">
            <FileQuestion className="ui-button-icon" />
          </span>
          <span className="quick-action-label">Question Bank</span>
        </button>
        <button className="quick-action-button" onClick={() => navigate(ROUTES.faculty.students)}>
          <span className="quick-action-icon-wrap">
            <BarChart3 className="ui-button-icon" />
          </span>
          <span className="quick-action-label">Student Performance</span>
        </button>
      </div>

      <div className="grid-responsive-4">
        <StatCard label="Assigned Courses" value={assignedCourses.length} icon={GraduationCap} tone="info" />
        <StatCard label="Assigned Batches" value={assignedBatches.length} icon={Layers} tone="default" />
        <StatCard label="My Students" value={totalStudents} icon={Users} tone="success" />
        <StatCard label="My Pending Questions" value={myPendingQuestions.length} icon={ShieldCheck} tone="warning" />
      </div>

      <div className="split-layout">
        <div className="form-section">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Assigned Courses</p>
            </div>
            {assignedCourses.length === 0 ? (
              <EmptyState title="No courses assigned yet" />
            ) : (
              <div className="form-section">
                {assignedCourses.map((course) => (
                  <div className="activity-item" key={course.id}>
                    <div className="activity-item-icon-wrap">
                      <BookOpen className="ui-button-icon" />
                    </div>
                    <div>
                      <p className="activity-item-title">{course.title}</p>
                      <p className="activity-item-meta">{course.examCategory} &middot; {course.studentCount} students</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Content Pending Review</p>
              <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.faculty.content)}>
                Open editor
              </Button>
            </div>
            {pendingContent.length === 0 ? (
              <EmptyState title="No content pending review" />
            ) : (
              <div className="form-section">
                {pendingContent.slice(0, 4).map((material) => (
                  <div className="activity-item" key={material.id}>
                    <div className="activity-item-icon-wrap">
                      <BookOpen className="ui-button-icon" />
                    </div>
                    <div>
                      <p className="activity-item-title">{material.title}</p>
                      <p className="activity-item-meta">Version {material.version}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="form-section">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Open Feedback Assigned to Me</p>
              <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.faculty.feedback)}>
                View all
              </Button>
            </div>
            {recentFeedback.length === 0 ? (
              <EmptyState icon={Flag} title="No open feedback" />
            ) : (
              <div className="form-section">
                {recentFeedback.map((item) => (
                  <div className="activity-item" key={item.id}>
                    <div className="activity-item-icon-wrap">
                      <Flag className="ui-button-icon" />
                    </div>
                    <div>
                      <p className="activity-item-title">{item.subject}</p>
                      <p className="activity-item-meta">{item.studentName} &middot; {formatRelativeTime(item.createdAt)}</p>
                    </div>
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
