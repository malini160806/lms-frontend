import type { EntityStatus } from './common'

export interface Course {
  id: string
  title: string
  description: string
  examCategory: string
  thumbnailUrl: string
  subjectIds: string[]
  facultyIds: string[]
  validityDays: number
  status: 'draft' | 'published' | 'unpublished'
  entityStatus: EntityStatus
  createdAt: string
  updatedAt: string
  studentCount: number
  price: number
}

export interface Enrollment {
  id: string
  studentId: string
  courseId: string
  batchId: string
  enrolledAt: string
  expiresAt: string
  progressPercent: number
  completedChapterIds: string[]
  status: 'active' | 'expired' | 'completed'
}

export interface Batch {
  id: string
  name: string
  courseId: string
  facultyIds: string[]
  capacity: number
  studentIds: string[]
  startDate: string
  endDate: string
  status: 'upcoming' | 'ongoing' | 'completed'
}

export interface Subject {
  id: string
  courseId: string
  name: string
  description: string
  order: number
  chapterIds: string[]
  status: 'draft' | 'published'
}

export interface Chapter {
  id: string
  subjectId: string
  name: string
  description: string
  order: number
  topicIds: string[]
  status: 'draft' | 'published'
  estimatedMinutes: number
}

export interface Topic {
  id: string
  chapterId: string
  name: string
  order: number
  hasNotes: boolean
  hasVideo: boolean
  practiceQuestionCount: number
  isLocked: boolean
  status: 'draft' | 'published'
}
