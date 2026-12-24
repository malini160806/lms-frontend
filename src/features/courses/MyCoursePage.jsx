import { Link } from 'react-router-dom'
import { ChevronRight, Award } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { getBatchById, getCourseById } from '@/data/mock/courses'
import { subjects } from '@/data/mock/subjects'
import { getSubjectProgress } from '@/data/mock/progress'

export default function MyCoursePage() {
  const user = useAuthStore((s) => s.user)
  const batch = getBatchById(user?.batchId)
  const course = getCourseById(user?.courseId)
  const subjectProgress = getSubjectProgress(user?.id)
  const overallPercent = Math.round(
    subjectProgress.reduce((sum, s) => sum + s.percent, 0) / subjectProgress.length,
  )

  return (
    <div className="stack stack-lg">
      <div className="card-flat home-greeting-banner row-between">
        <div className="stack stack-sm">
          <span className="text-caption">{course?.exam}</span>
          <h1 className="heading-lg">{course?.name}</h1>
          <p className="text-secondary">
            {batch?.name} · {batch?.startDate} to {batch?.endDate}
          </p>
          <p className="text-secondary">{subjects.length} subjects · {overallPercent}% complete</p>
        </div>
      </div>

      <div className="course-subject-grid">
        {subjects.map((subject) => {
          const progress = subjectProgress.find((p) => p.subjectId === subject.id)
          const percent = progress?.percent ?? 0
          const totalTopics = subject.units.reduce((sum, u) => sum + u.topics.length, 0)
          const doneTopics = Math.round((percent / 100) * totalTopics)

          return (
            <Link key={subject.id} to="/app/syllabus" className="card card-interactive stack stack-md">
              <div className="row row-gap-md">
                <div className={`icon-tile icon-tile--${subject.color}`}>
                  <Award size={18} strokeWidth={1.75} />
                </div>
                <div style={{ flex: 1 }}>
                  <span className="text-body" style={{ fontWeight: 700 }}>{subject.name}</span>
                  <div className="text-secondary">{doneTopics} of {totalTopics} topics</div>
                </div>
                <ChevronRight size={18} className="text-secondary" />
              </div>
              <div className="row-between">
                <div className="onboarding-progress-track" style={{ flex: 1, marginRight: 'var(--space-3)' }}>
                  <div className="onboarding-progress-fill" style={{ '--progress': `${percent}%` }} />
                </div>
                <span className="text-body" style={{ fontWeight: 700 }}>{percent}%</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
