export interface DailyChallenge {
  id: string
  date: string
  title: string
  questionIds: string[]
  durationMinutes: number
  courseIds: string[]
  batchIds: string[]
  status: 'scheduled' | 'live' | 'ended'
}

export interface ChallengeAttempt {
  id: string
  challengeId: string
  studentId: string
  score: number
  maxScore: number
  correctCount: number
  timeTakenSeconds: number
  rank: number
  completedAt: string
}

export interface LeaderboardEntry {
  rank: number
  studentId: string
  studentName: string
  avatarUrl?: string
  score: number
  accuracy: number
  rankMovement: number
}

export type LeaderboardScope = 'daily' | 'weekly' | 'monthly' | 'course' | 'batch'

export interface BookmarkItem {
  id: string
  studentId: string
  type: 'note' | 'page' | 'question' | 'formula'
  refId: string
  title: string
  subjectId: string
  createdAt: string
}

export interface ChatMessage {
  id: string
  batchId: string
  senderId: string
  senderName: string
  senderRole: 'student' | 'faculty' | 'admin'
  text: string
  createdAt: string
  isPinned: boolean
  isDeleted: boolean
  isFlagged: boolean
  replyToId?: string
  attachmentUrl?: string
}

export interface Notification {
  id: string
  userId: string
  type:
    | 'course-announcement'
    | 'study-material'
    | 'upcoming-test'
    | 'test-result'
    | 'daily-challenge'
    | 'faculty-announcement'
    | 'feedback-response'
  title: string
  message: string
  isRead: boolean
  createdAt: string
  linkTo?: string
}

export type FeedbackCategory =
  | 'incorrect-answer'
  | 'incorrect-solution'
  | 'missing-content'
  | 'technical-issue'
  | 'general'

export interface FeedbackItem {
  id: string
  studentId: string
  studentName: string
  category: FeedbackCategory
  subject: string
  message: string
  relatedRefId?: string
  attachmentUrl?: string
  priority: 'low' | 'medium' | 'high'
  status: 'open' | 'in-progress' | 'resolved' | 'rejected'
  assignedFacultyId?: string
  response?: string
  createdAt: string
  resolvedAt?: string
}
