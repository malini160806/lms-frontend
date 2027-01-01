import { Link } from 'react-router-dom'
import { ChevronRight, Award } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { usePracticeStore } from '@/store/practiceStore'
import { getBatchById, getCourseById } from '@/data/mock/courses'
import { subjects } from '@/data/mock/subjects'

export default function MyCoursePage() {
  const user = useAuthStore((s) => s.user)
  const batch = getBatchById(user?.batchId)
  const course = getCourseById(user?.courseId)
  const { getSubjectPercent, getTopicProgress } = usePracticeStore()
  const subjectPercents = subjects.map((s) => getSubjectPercent(s.id))
  const overallPercent = Math.round(subjectPercents.reduce((sum, p) => sum + p, 0) / subjectPercents.length)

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
          const percent = getSubjectPercent(subject.id)
          const topics = subject.units.flatMap((u) => u.topics)
          const doneTopics = topics.filter((t) => getTopicProgress(t.id).attempts > 0).length

          return (
            <Link key={subject.id} to="/app/syllabus" className="card card-interactive stack stack-md">
              <div className="row row-gap-md">
                <div className={`icon-tile icon-tile--${subject.color}`}>
                  <Award size={18} strokeWidth={1.75} />
                </div>
                <div className="flex-1-minw0">
                  <span className="text-body text-strong">{subject.name}</span>
                  <div className="text-secondary">{doneTopics} of {topics.length} topics</div>
                </div>
                <ChevronRight size={18} className="text-secondary" />
              </div>
              <div className="row-between">
                <div className="onboarding-progress-track course-subject-card__track">
                  <div className="onboarding-progress-fill" style={{ '--progress': `${percent}%` }} />
                </div>
                <span className="text-body text-strong">{percent}%</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
