export type TestType = 'full-length' | 'subject' | 'chapter' | 'previous-year'

export interface TestSection {
  id: string
  name: string
  questionIds: string[]
}

export interface Test {
  id: string
  title: string
  description: string
  type: TestType
  courseId: string
  batchIds: string[]
  subjectId?: string
  chapterId?: string
  durationMinutes: number
  totalMarks: number
  sections: TestSection[]
  positiveMarksDefault: number
  negativeMarksDefault: number
  attemptLimit: number
  startAt: string
  endAt: string
  resultVisibility: 'immediate' | 'after-end-date' | 'manual'
  answerVisibility: 'immediate' | 'after-end-date' | 'never'
  status: 'draft' | 'published' | 'archived'
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed'
}

export type QuestionAttemptState =
  | 'not-visited'
  | 'answered'
  | 'not-answered'
  | 'marked-for-review'
  | 'answered-marked-for-review'

export interface QuestionAttempt {
  questionId: string
  state: QuestionAttemptState
  selectedOptionIds: string[]
  numericalValue?: number
  timeSpentSeconds: number
}

export interface TestAttempt {
  id: string
  testId: string
  studentId: string
  startedAt: string
  deadline: string
  submittedAt?: string
  status: 'in-progress' | 'submitted' | 'auto-submitted'
  answers: Record<string, QuestionAttempt>
  currentQuestionId?: string
}
