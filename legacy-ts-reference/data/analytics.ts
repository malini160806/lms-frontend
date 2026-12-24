import type { AdminAnalyticsSummary, DailyActivity, StudentAnalyticsSummary, SubjectProgress } from '@/types'
import { subjects } from './courses'
import { getResultsForStudent } from './results'
import { tests } from './tests'
import { feedbackItems } from './engagement'
import { questions } from './questions'
import { batches, courses } from './courses'
import { faculty, students } from './users'

function dateOffset(daysAgo: number) {
  const d = new Date('2026-12-22T00:00:00Z')
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().slice(0, 10)
}

export const dailyActivityByStudent: Record<string, DailyActivity[]> = {}

students.forEach((student, sIdx) => {
  const activity: DailyActivity[] = []
  // 60 days (~2 months) of history, with a gentle upward trend in the more recent
  // weeks to reflect a student who has been building momentum on the platform.
  for (let i = 59; i >= 0; i--) {
    const weekday = new Date(dateOffset(i)).getDay()
    const base = weekday === 0 ? 20 : 45
    const variance = (sIdx * 7 + i * 3) % 40
    const momentum = Math.round(((59 - i) / 59) * 20)
    activity.push({
      date: dateOffset(i),
      studyMinutes: base + variance + momentum,
      questionsAttempted: Math.max(0, Math.round((base + variance + momentum) / 6)),
      testsAttempted: i % 6 === 0 ? 1 : 0,
    })
  }
  dailyActivityByStudent[student.id] = activity
})

export function getStudentAnalytics(studentId: string): StudentAnalyticsSummary {
  const student = students.find((s) => s.id === studentId)
  const results = getResultsForStudent(studentId)
  const subjectProgress: SubjectProgress[] = subjects.slice(0, 8).map((subject, idx) => ({
    subjectId: subject.id,
    subjectName: subject.name,
    completionPercent: 20 + ((idx * 13 + studentId.length * 5) % 75),
    accuracy: 50 + ((idx * 9 + studentId.length * 4) % 45),
  }))

  const sorted = [...subjectProgress].sort((a, b) => b.accuracy - a.accuracy)

  return {
    studentId,
    overallProgress: student
      ? Math.round(subjectProgress.reduce((sum, s) => sum + s.completionPercent, 0) / subjectProgress.length)
      : 0,
    studyStreak: student?.studyStreak ?? 0,
    totalStudyHours: Math.round(
      (dailyActivityByStudent[studentId]?.reduce((sum, d) => sum + d.studyMinutes, 0) ?? 0) / 60,
    ),
    subjectProgress,
    dailyActivity: dailyActivityByStudent[studentId] ?? [],
    strongSubjects: sorted.slice(0, 3).map((s) => s.subjectName),
    weakSubjects: sorted.slice(-3).map((s) => s.subjectName),
    testPerformanceTrend: results
      .slice()
      .reverse()
      .map((r) => {
        const test = tests.find((t) => t.id === r.testId)
        return { testName: test?.title ?? r.testId, percentage: r.percentage, date: r.createdAt.slice(0, 10) }
      }),
  }
}

export function getAdminAnalytics(): AdminAnalyticsSummary {
  const enrollmentTrend = Array.from({ length: 14 }, (_, i) => ({
    date: dateOffset(13 - i),
    count: 2 + ((i * 3) % 6),
  }))

  return {
    totalStudents: students.length,
    activeStudents: students.filter((s) => s.status === 'active').length,
    totalFaculty: faculty.length,
    totalCourses: courses.length,
    activeBatches: batches.filter((b) => b.status === 'ongoing').length,
    totalQuestions: questions.length,
    publishedTests: tests.filter((t) => t.status === 'published').length,
    pendingReviews: questions.filter((q) => q.approvalStatus === 'pending').length + 3,
    feedbackCount: feedbackItems.filter((f) => f.status === 'open' || f.status === 'in-progress').length,
    enrollmentTrend,
    courseCompletionRates: courses.map((c, idx) => ({
      courseName: c.title,
      completionRate: 35 + ((idx * 17) % 50),
    })),
  }
}
