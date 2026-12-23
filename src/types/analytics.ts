export interface DailyActivity {
  date: string
  studyMinutes: number
  questionsAttempted: number
  testsAttempted: number
}

export interface SubjectProgress {
  subjectId: string
  subjectName: string
  completionPercent: number
  accuracy: number
}

export interface StudentAnalyticsSummary {
  studentId: string
  overallProgress: number
  studyStreak: number
  totalStudyHours: number
  subjectProgress: SubjectProgress[]
  dailyActivity: DailyActivity[]
  strongSubjects: string[]
  weakSubjects: string[]
  testPerformanceTrend: { testName: string; percentage: number; date: string }[]
}

export interface AdminAnalyticsSummary {
  totalStudents: number
  activeStudents: number
  totalFaculty: number
  totalCourses: number
  activeBatches: number
  totalQuestions: number
  publishedTests: number
  pendingReviews: number
  feedbackCount: number
  enrollmentTrend: { date: string; count: number }[]
  courseCompletionRates: { courseName: string; completionRate: number }[]
}
