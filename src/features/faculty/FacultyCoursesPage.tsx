import { useNavigate } from 'react-router-dom'
import { BookOpen, FileQuestion, Layers, Library } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useSyllabusStore } from '@/stores/useSyllabusStore'
import { formatCurrencyINR } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import type { FacultyProfile } from '@/types'

export function FacultyCoursesPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser) as FacultyProfile | null
  const courses = useAdminCatalogStore((s) => s.courses).filter((c) => currentUser?.assignedCourseIds.includes(c.id))
  const batches = useAdminCatalogStore((s) => s.batches).filter((b) => currentUser?.assignedBatchIds.includes(b.id))
  const subjects = useSyllabusStore((s) => s.subjects)

  return (
    <PageContainer>
      <PageHeader title="My Courses" description="Courses you are assigned to teach." />

      {courses.length === 0 ? (
        <EmptyState icon={BookOpen} title="No courses assigned" description="Contact your administrator to get assigned to a course." />
      ) : (
        <div className="grid-responsive-3">
          {courses.map((course) => {
            const courseSubjects = subjects.filter((s) => s.courseId === course.id && currentUser?.assignedSubjectIds.includes(s.id))
            const courseBatches = batches.filter((b) => b.courseId === course.id)
            return (
              <div className="course-card" key={course.id}>
                <div className="course-card-thumb">
                  <BookOpen className="course-card-thumb-icon" />
                </div>
                <div className="course-card-body">
                  <p className="card-title">{course.title}</p>
                  <p className="card-subtitle">{course.description}</p>
                  <div className="course-card-meta-row">
                    <span className="course-card-meta-item">
                      <Layers className="course-card-meta-icon" /> {courseBatches.length} batches
                    </span>
                    <span className="course-card-meta-item">{course.studentCount} students</span>
                    <span className="course-card-meta-item">{formatCurrencyINR(course.price)}</span>
                  </div>
                  <p className="ui-table-cell-muted">
                    My subjects: {courseSubjects.length > 0 ? courseSubjects.map((s) => s.name).join(', ') : 'None assigned'}
                  </p>
                  <div className="card-footer">
                    <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.faculty.content)}>
                      <Library className="ui-button-icon" /> Content
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.faculty.questions)}>
                      <FileQuestion className="ui-button-icon" /> Questions
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}
