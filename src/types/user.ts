import type { EntityStatus, Role } from './common'

export interface User {
  id: string
  name: string
  email: string
  mobile?: string
  role: Role
  avatarUrl?: string
  status: EntityStatus
  createdAt: string
}

export interface StudentProfile extends User {
  role: 'student'
  collegeName: string
  degree: string
  department: string
  graduationYear: number
  targetExam: string
  targetExamYear: number
  batchId: string
  courseIds: string[]
  studyStreak: number
  lastActiveAt: string
}

export interface FacultyProfile extends User {
  role: 'faculty'
  designation: string
  specialization: string[]
  assignedCourseIds: string[]
  assignedBatchIds: string[]
  assignedSubjectIds: string[]
  bio?: string
}

export interface AdminProfile extends User {
  role: 'admin' | 'superadmin'
  designation: string
}

export interface NotificationPreferences {
  courseAnnouncements: boolean
  newStudyMaterial: boolean
  upcomingTests: boolean
  testResults: boolean
  dailyChallengeReminders: boolean
  facultyAnnouncements: boolean
  feedbackResponses: boolean
}

export interface AppearancePreferences {
  theme: 'light' | 'dark' | 'system'
  reducedMotion: boolean
}
