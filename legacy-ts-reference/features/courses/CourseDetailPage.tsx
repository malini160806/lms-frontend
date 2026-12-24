import { useNavigate, useParams } from 'react-router-dom'
import { BookOpen, Calendar, CheckCircle2, ClipboardList, Layers, Users } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { EmptyState } from '@/components/common/EmptyState'
import { courses, getChaptersBySubject, getSubjectsByCourse } from '@/data'
import { faculty } from '@/data/users'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCourseStore } from '@/stores/useCourseStore'
import { formatDate } from '@/utils/format'
import { ROUTES } from '@/constants/routes'

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const getCourseProgress = useCourseStore((s) => s.getCourseProgress)
  const course = courses.find((c) => c.id === courseId)

  if (!course) {
    return (
      <PageContainer>
        <EmptyState icon={BookOpen} title="Course not found" />
      </PageContainer>
    )
  }

  const studentId = currentUser?.id ?? 'student-1'
  const progress = getCourseProgress(studentId, course.id)
  const subjects = getSubjectsByCourse(course.id)
  const totalChapters = subjects.reduce((sum, s) => sum + getChaptersBySubject(s.id).length, 0)
  const courseFaculty = faculty.filter((f) => course.facultyIds.includes(f.id))

  return (
    <PageContainer>
      <div className="course-detail-header">
        <span className="ui-badge" data-tone="brand">
          {course.examCategory}
        </span>
        <h1 className="text-page-title">{course.title}</h1>
        <p className="auth-showcase-text">{course.description}</p>
        <div className="course-detail-stats-row">
          <div className="course-detail-stat">
            <strong>{subjects.length}</strong>
            <span>Subjects</span>
          </div>
          <div className="course-detail-stat">
            <strong>{totalChapters}</strong>
            <span>Chapters</span>
          </div>
          <div className="course-detail-stat">
            <strong>{course.validityDays}</strong>
            <span>Days Validity</span>
          </div>
          <div className="course-detail-stat">
            <strong>{progress}%</strong>
            <span>Completed</span>
          </div>
        </div>
      </div>

      <div className="split-layout">
        <div className="form-section">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Your Progress</p>
            </div>
            <Progress value={progress} />
            <Button onClick={() => navigate(ROUTES.student.syllabus(course.id))}>View Syllabus</Button>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Subjects Covered</p>
            </div>
            <div className="form-section">
              {subjects.map((subject) => (
                <div className="activity-item" key={subject.id}>
                  <div className="activity-item-icon-wrap">
                    <Layers className="ui-button-icon" />
                  </div>
                  <div>
                    <p className="activity-item-title">{subject.name}</p>
                    <p className="activity-item-meta">{getChaptersBySubject(subject.id).length} chapters</p>
                  </div>
                  <CheckCircle2 className="ui-button-icon hide-mobile" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Course Faculty</p>
            </div>
            <div className="form-section">
              {courseFaculty.map((f) => (
                <div className="activity-item" key={f.id}>
                  <div className="activity-item-icon-wrap">
                    <Users className="ui-button-icon" />
                  </div>
                  <div>
                    <p className="activity-item-title">{f.name}</p>
                    <p className="activity-item-meta">{f.designation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Course Details</p>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">
                <Calendar className="ui-dropdown-item-icon" /> Created
              </span>
              <span className="text-body">{formatDate(course.createdAt)}</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-label">
                <ClipboardList className="ui-dropdown-item-icon" /> Enrolled students
              </span>
              <span className="text-body">{course.studentCount}</span>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
