import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute, RequireAuth } from './ProtectedRoute'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { ComingSoon } from '@/components/common/ComingSoon'
import { ROLES } from '@/constants/roles'

import AuthLayout from '@/layouts/AuthLayout'
import StudentLayout from '@/layouts/StudentLayout'
import ExamLayout from '@/layouts/ExamLayout'
import AdminLayout from '@/layouts/AdminLayout'

const AuthPage = lazy(() => import('@/features/auth/AuthPage'))
const ForgotPasswordPage = lazy(() => import('@/features/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/features/auth/ResetPasswordPage'))
const OnboardingPage = lazy(() => import('@/features/onboarding/OnboardingPage'))

const HomePage = lazy(() => import('@/features/dashboard/HomePage'))
const MyCoursePage = lazy(() => import('@/features/courses/MyCoursePage'))
const SyllabusPage = lazy(() => import('@/features/syllabus/SyllabusPage'))
const NotesReaderPage = lazy(() => import('@/features/notes/NotesReaderPage'))
const PracticeQuestionPage = lazy(() => import('@/features/practice/PracticeQuestionPage'))
const TopicResultPage = lazy(() => import('@/features/practice/TopicResultPage'))

const TestListPage = lazy(() => import('@/features/tests/TestListPage'))
const TestInstructionsPage = lazy(() => import('@/features/tests/TestInstructionsPage'))
const TestPlayerPage = lazy(() => import('@/features/tests/TestPlayerPage'))
const TestResultPage = lazy(() => import('@/features/tests/TestResultPage'))
const AnswerReviewPage = lazy(() => import('@/features/tests/AnswerReviewPage'))

const DailyChallengePage = lazy(() => import('@/features/dailyChallenge/DailyChallengePage'))
const LeaderboardPage = lazy(() => import('@/features/leaderboard/LeaderboardPage'))
const LecturesPage = lazy(() => import('@/features/lectures/LecturesPage'))
const AssignmentsPage = lazy(() => import('@/features/assignments/AssignmentsPage'))
const ChatPage = lazy(() => import('@/features/chat/ChatPage'))
const NotificationsPage = lazy(() => import('@/features/notifications/NotificationsPage'))
const BookmarksPage = lazy(() => import('@/features/bookmarks/BookmarksPage'))
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage'))

const AdminDashboardPage = lazy(() => import('@/features/admin/AdminDashboardPage'))
const UsersRolesPage = lazy(() => import('@/features/admin/UsersRolesPage'))
const CourseManagementPage = lazy(() => import('@/features/admin/CourseManagementPage'))
const BatchesPage = lazy(() => import('@/features/admin/BatchesPage'))
const SyllabusManagerPage = lazy(() => import('@/features/admin/SyllabusManagerPage'))
const ContentEditorPage = lazy(() => import('@/features/admin/ContentEditorPage'))
const QuestionBankPage = lazy(() => import('@/features/admin/QuestionBankPage'))
const ReviewQueuePage = lazy(() => import('@/features/admin/ReviewQueuePage'))
const TestBuilderPage = lazy(() => import('@/features/admin/TestBuilderPage'))
const ChallengeSchedulerPage = lazy(() => import('@/features/admin/ChallengeSchedulerPage'))
const ResultsAnalyticsPage = lazy(() => import('@/features/admin/ResultsAnalyticsPage'))
const FeedbackInboxPage = lazy(() => import('@/features/admin/FeedbackInboxPage'))
const ChatModerationPage = lazy(() => import('@/features/admin/ChatModerationPage'))

function Fallback() {
  return (
    <div className="row-center" style={{ minHeight: '40vh' }}>
      <div className="skeleton" style={{ width: 120, height: 32 }} />
    </div>
  )
}

function withSuspense(element) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<Fallback />}>{element}</Suspense>
    </ErrorBoundary>
  )
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={withSuspense(<AuthPage />)} />
        <Route path="/forgot-password" element={withSuspense(<ForgotPasswordPage />)} />
        <Route path="/reset-password" element={withSuspense(<ResetPasswordPage />)} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route path="/onboarding" element={withSuspense(<OnboardingPage />)} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
        <Route element={<StudentLayout />}>
          <Route path="/app/home" element={withSuspense(<HomePage />)} />
          <Route path="/app/course" element={withSuspense(<MyCoursePage />)} />
          <Route path="/app/syllabus" element={withSuspense(<SyllabusPage />)} />
          <Route path="/app/notes/:subjectId/:topicId" element={withSuspense(<NotesReaderPage />)} />
          <Route path="/app/practice/:topicId" element={withSuspense(<PracticeQuestionPage />)} />
          <Route path="/app/practice/:topicId/result" element={withSuspense(<TopicResultPage />)} />

          <Route path="/app/tests" element={withSuspense(<TestListPage />)} />
          <Route path="/app/tests/:testId/instructions" element={withSuspense(<TestInstructionsPage />)} />
          <Route path="/app/tests/:testId/result" element={withSuspense(<TestResultPage />)} />
          <Route path="/app/tests/:testId/review" element={withSuspense(<AnswerReviewPage />)} />

          <Route path="/app/daily-challenge" element={withSuspense(<DailyChallengePage />)} />
          <Route path="/app/leaderboard" element={withSuspense(<LeaderboardPage />)} />
          <Route path="/app/lectures" element={withSuspense(<LecturesPage />)} />
          <Route path="/app/lectures/:lectureId/assignment" element={withSuspense(<AssignmentsPage />)} />
          <Route path="/app/chat" element={withSuspense(<ChatPage />)} />
          <Route path="/app/notifications" element={withSuspense(<NotificationsPage />)} />
          <Route path="/app/bookmarks" element={withSuspense(<BookmarksPage />)} />
          <Route path="/app/profile" element={withSuspense(<ProfilePage />)} />
        </Route>

        <Route element={<ExamLayout />}>
          <Route path="/app/tests/:testId/player" element={withSuspense(<TestPlayerPage />)} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.EMPLOYEE]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={withSuspense(<AdminDashboardPage />)} />
          <Route path="/admin/users" element={withSuspense(<UsersRolesPage />)} />
          <Route path="/admin/courses" element={withSuspense(<CourseManagementPage />)} />
          <Route path="/admin/batches" element={withSuspense(<BatchesPage />)} />
          <Route path="/admin/syllabus" element={withSuspense(<SyllabusManagerPage />)} />
          <Route path="/admin/content" element={withSuspense(<ContentEditorPage />)} />
          <Route path="/admin/questions" element={withSuspense(<QuestionBankPage />)} />
          <Route path="/admin/review" element={withSuspense(<ReviewQueuePage />)} />
          <Route path="/admin/tests" element={withSuspense(<TestBuilderPage />)} />
          <Route path="/admin/daily-challenge" element={withSuspense(<ChallengeSchedulerPage />)} />
          <Route path="/admin/results" element={withSuspense(<ResultsAnalyticsPage />)} />
          <Route path="/admin/feedback" element={withSuspense(<FeedbackInboxPage />)} />
          <Route path="/admin/chat" element={withSuspense(<ChatModerationPage />)} />
        </Route>
      </Route>

      <Route path="*" element={<ComingSoon title="Page not found" />} />
    </Routes>
  )
}
