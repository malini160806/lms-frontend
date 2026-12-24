export interface SubjectAnalysis {
  subjectId: string
  subjectName: string
  correct: number
  incorrect: number
  unattempted: number
  marksScored: number
  maxMarks: number
  accuracy: number
}

export interface DifficultyAnalysis {
  difficulty: 'easy' | 'medium' | 'hard'
  correct: number
  incorrect: number
  unattempted: number
}

export interface TestResult {
  id: string
  attemptId: string
  testId: string
  studentId: string
  score: number
  maxMarks: number
  percentage: number
  accuracy: number
  rank: number
  totalParticipants: number
  percentile: number
  correctCount: number
  incorrectCount: number
  unattemptedCount: number
  negativeMarks: number
  timeTakenSeconds: number
  subjectAnalysis: SubjectAnalysis[]
  difficultyAnalysis: DifficultyAnalysis[]
  createdAt: string
}
