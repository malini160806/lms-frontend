import type { ApprovalStatus, DifficultyLevel } from './common'

export type QuestionType = 'mcq' | 'msq' | 'numerical' | 'assertion-reason'

export interface QuestionOption {
  id: string
  text: string
}

export interface Question {
  id: string
  courseId: string
  subjectId: string
  chapterId: string
  topicId: string
  type: QuestionType
  difficulty: DifficultyLevel
  statement: string
  imageUrl?: string
  options?: QuestionOption[]
  correctOptionIds?: string[]
  numericalAnswer?: { min: number; max: number; unit?: string }
  assertionText?: string
  reasonText?: string
  explanation: string
  marks: number
  negativeMarks: number
  previousYear?: { exam: string; year: number }
  approvalStatus: ApprovalStatus
  createdBy: string
  createdAt: string
  tags: string[]
}
