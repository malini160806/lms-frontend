import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Calendar, Layers } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { courses, getSubjectsByCourse } from '@/data'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCourseStore } from '@/stores/useCourseStore'
import { ROUTES } from '@/constants/routes'
import type { StudentProfile } from '@/types'

export function MyCoursesPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser) as StudentProfile | null
  const getCourseProgress = useCourseStore((s) => s.getCourseProgress)
  const [search, setSearch] = useState('')
  const [examFilter, setExamFilter] = useState('all')

  const studentId = currentUser?.id ?? 'student-1'
  const enrolledCourseIds = currentUser?.courseIds ?? ['course-1']

  const examOptions = [
    { value: 'all', label: 'All Exams' },
    ...Array.from(new Set(courses.map((c) => c.examCategory))).map((e) => ({ value: e, label: e })),
  ]

  const filteredCourses = useMemo(() => {
    return courses
      .filter((c) => enrolledCourseIds.includes(c.id))
      .filter((c) => c.title.toLowerCase().includes(search.toLowerCase()))
      .filter((c) => examFilter === 'all' || c.examCategory === examFilter)
  }, [enrolledCourseIds, search, examFilter])

  return (
    <PageContainer>
      <PageHeader title="My Courses" description="Continue your preparation across enrolled courses." />

      <div className="course-filter-bar">
        <SearchInput value={search} onChange={setSearch} placeholder="Search courses..." />
        <FilterDropdown label="Exam" options={examOptions} value={examFilter} onChange={setExamFilter} />
      </div>

      {filteredCourses.length === 0 ? (
        <EmptyState icon={BookOpen} title="No courses found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid-responsive-3">
          {filteredCourses.map((course) => {
            const progress = getCourseProgress(studentId, course.id)
            const subjects = getSubjectsByCourse(course.id)
            return (
              <div key={course.id} className="course-card" data-interactive="true" onClick={() => navigate(ROUTES.student.courseDetail(course.id))}>
                <div className="course-card-thumb">
                  <BookOpen className="course-card-thumb-icon" />
                </div>
                <div className="course-card-body">
                  <p className="card-title">{course.title}</p>
                  <p className="card-subtitle">{course.description}</p>
                  <div className="course-card-meta-row">
                    <span className="course-card-meta-item">
                      <Layers className="course-card-meta-icon" />
                      {subjects.length} subjects
                    </span>
                    <span className="course-card-meta-item">
                      <Calendar className="course-card-meta-icon" />
                      Valid {course.validityDays} days
                    </span>
                  </div>
                  <Progress value={progress} />
                  <div className="course-card-meta-row">
                    <span>{progress}% complete</span>
                  </div>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(ROUTES.student.syllabus(course.id))
                    }}
                  >
                    Continue Learning
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}
