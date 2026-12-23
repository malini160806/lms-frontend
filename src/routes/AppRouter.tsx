import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthLayout } from '@/layouts/AuthLayout'
import { StudentLayout } from '@/layouts/StudentLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { FacultyLayout } from '@/layouts/FacultyLayout'
import { ReaderLayout } from '@/layouts/ReaderLayout'
import { ExaminationLayout } from '@/layouts/ExaminationLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { RouteLoadingFallback } from './RouteLoadingFallback'
import { NotFoundPage } from './NotFoundPage'
import { UnauthorizedPage } from './UnauthorizedPage'
import { ROUTES } from '@/constants/routes'

const LoginPage = lazy(() => import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('@/features/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })))
const ForgotPasswordPage = lazy(() => import('@/features/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })))
const ResetPasswordPage = lazy(() => import('@/features/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })))
const VerifyEmailPage = lazy(() => import('@/features/auth/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })))
const OnboardingPage = lazy(() => import('@/features/auth/OnboardingPage').then((m) => ({ default: m.OnboardingPage })))

const StudentDashboardPage = lazy(() =>
  import('@/features/dashboard/StudentDashboardPage').then((m) => ({ default: m.StudentDashboardPage })),
)
const MyCoursesPage = lazy(() => import('@/features/courses/MyCoursesPage').then((m) => ({ default: m.MyCoursesPage })))
const CourseDetailPage = lazy(() => import('@/features/courses/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage })))
const SyllabusPage = lazy(() => import('@/features/syllabus/SyllabusPage').then((m) => ({ default: m.SyllabusPage })))
const ReaderPage = lazy(() => import('@/features/reader/ReaderPage').then((m) => ({ default: m.ReaderPage })))
const PracticeHubPage = lazy(() => import('@/features/practice/PracticeHubPage').then((m) => ({ default: m.PracticeHubPage })))
const PracticeSessionPage = lazy(() =>
  import('@/features/practice/PracticeSessionPage').then((m) => ({ default: m.PracticeSessionPage })),
)
const TestListPage = lazy(() => import('@/features/tests/TestListPage').then((m) => ({ default: m.TestListPage })))
const TestInstructionsPage = lazy(() =>
  import('@/features/tests/TestInstructionsPage').then((m) => ({ default: m.TestInstructionsPage })),
)
const ExaminationPlayerPage = lazy(() =>
  import('@/features/tests/ExaminationPlayerPage').then((m) => ({ default: m.ExaminationPlayerPage })),
)
const TestResultPage = lazy(() => import('@/features/results/TestResultPage').then((m) => ({ default: m.TestResultPage })))
const AnswerReviewPage = lazy(() => import('@/features/results/AnswerReviewPage').then((m) => ({ default: m.AnswerReviewPage })))
const DailyChallengePage = lazy(() =>
  import('@/features/challenges/DailyChallengePage').then((m) => ({ default: m.DailyChallengePage })),
)
const LeaderboardPage = lazy(() => import('@/features/leaderboard/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })))
const BookmarksPage = lazy(() => import('@/features/bookmarks/BookmarksPage').then((m) => ({ default: m.BookmarksPage })))
const ChatPage = lazy(() => import('@/features/chat/ChatPage').then((m) => ({ default: m.ChatPage })))
const NotificationsPage = lazy(() =>
  import('@/features/notifications/NotificationsPage').then((m) => ({ default: m.NotificationsPage })),
)
const FeedbackPage = lazy(() => import('@/features/feedback/FeedbackPage').then((m) => ({ default: m.FeedbackPage })))
const ProgressPage = lazy(() => import('@/features/analytics/ProgressPage').then((m) => ({ default: m.ProgressPage })))
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const SettingsPage = lazy(() => import('@/features/profile/SettingsPage').then((m) => ({ default: m.SettingsPage })))

const AdminDashboardPage = lazy(() =>
  import('@/features/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
)
const UsersRolesPage = lazy(() => import('@/features/admin/UsersRolesPage').then((m) => ({ default: m.UsersRolesPage })))
const CourseManagementPage = lazy(() =>
  import('@/features/admin/CourseManagementPage').then((m) => ({ default: m.CourseManagementPage })),
)
const BatchManagementPage = lazy(() =>
  import('@/features/admin/BatchManagementPage').then((m) => ({ default: m.BatchManagementPage })),
)
const SyllabusManagementPage = lazy(() =>
  import('@/features/admin/SyllabusManagementPage').then((m) => ({ default: m.SyllabusManagementPage })),
)
const ContentManagementPage = lazy(() =>
  import('@/features/admin/ContentManagementPage').then((m) => ({ default: m.ContentManagementPage })),
)
const QuestionBankPage = lazy(() => import('@/features/admin/QuestionBankPage').then((m) => ({ default: m.QuestionBankPage })))
const ReviewQueuePage = lazy(() => import('@/features/admin/ReviewQueuePage').then((m) => ({ default: m.ReviewQueuePage })))
const TestBuilderListPage = lazy(() =>
  import('@/features/admin/TestBuilderListPage').then((m) => ({ default: m.TestBuilderListPage })),
)
const TestBuilderPage = lazy(() => import('@/features/admin/TestBuilderPage').then((m) => ({ default: m.TestBuilderPage })))
const ChallengeManagementPage = lazy(() =>
  import('@/features/admin/ChallengeManagementPage').then((m) => ({ default: m.ChallengeManagementPage })),
)
const AdminResultsPage = lazy(() => import('@/features/admin/AdminResultsPage').then((m) => ({ default: m.AdminResultsPage })))
const AdminAnalyticsPage = lazy(() =>
  import('@/features/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })),
)
const FeedbackInboxPage = lazy(() => import('@/features/admin/FeedbackInboxPage').then((m) => ({ default: m.FeedbackInboxPage })))
const ChatModerationPage = lazy(() =>
  import('@/features/admin/ChatModerationPage').then((m) => ({ default: m.ChatModerationPage })),
)
const AdminSettingsPage = lazy(() => import('@/features/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })))
const AuditLogsPage = lazy(() => import('@/features/admin/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage })))

const FacultyDashboardPage = lazy(() =>
  import('@/features/faculty/FacultyDashboardPage').then((m) => ({ default: m.FacultyDashboardPage })),
)
const FacultyCoursesPage = lazy(() => import('@/features/faculty/FacultyCoursesPage').then((m) => ({ default: m.FacultyCoursesPage })))
const FacultyBatchesPage = lazy(() => import('@/features/faculty/FacultyBatchesPage').then((m) => ({ default: m.FacultyBatchesPage })))
const FacultyStudentsPage = lazy(() =>
  import('@/features/faculty/FacultyStudentsPage').then((m) => ({ default: m.FacultyStudentsPage })),
)
const FacultyProfilePage = lazy(() => import('@/features/faculty/FacultyProfilePage').then((m) => ({ default: m.FacultyProfilePage })))

export function AppRouter() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
          <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
          <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />
          <Route path={ROUTES.verifyEmail} element={<VerifyEmailPage />} />
          <Route path={ROUTES.onboarding} element={<OnboardingPage />} />
          <Route path={ROUTES.unauthorized} element={<UnauthorizedPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route element={<StudentLayout />}>
            <Route path={ROUTES.student.dashboard} element={<StudentDashboardPage />} />
            <Route path={ROUTES.student.courses} element={<MyCoursesPage />} />
            <Route path={ROUTES.student.courseDetail(':courseId')} element={<CourseDetailPage />} />
            <Route path={ROUTES.student.syllabus(':courseId')} element={<SyllabusPage />} />
            <Route path={ROUTES.student.practice} element={<PracticeHubPage />} />
            <Route path={ROUTES.student.practiceSession(':sessionId')} element={<PracticeSessionPage />} />
            <Route path={ROUTES.student.tests} element={<TestListPage />} />
            <Route path={ROUTES.student.testInstructions(':testId')} element={<TestInstructionsPage />} />
            <Route path={ROUTES.student.results(':attemptId')} element={<TestResultPage />} />
            <Route path={ROUTES.student.resultsReview(':attemptId')} element={<AnswerReviewPage />} />
            <Route path={ROUTES.student.dailyChallenge} element={<DailyChallengePage />} />
            <Route path={ROUTES.student.leaderboard} element={<LeaderboardPage />} />
            <Route path={ROUTES.student.bookmarks} element={<BookmarksPage />} />
            <Route path={ROUTES.student.chat} element={<ChatPage />} />
            <Route path={ROUTES.student.notifications} element={<NotificationsPage />} />
            <Route path={ROUTES.student.feedback} element={<FeedbackPage />} />
            <Route path={ROUTES.student.progress} element={<ProgressPage />} />
            <Route path={ROUTES.student.profile} element={<ProfilePage />} />
            <Route path={ROUTES.student.settings} element={<SettingsPage />} />
          </Route>

          <Route element={<ReaderLayout />}>
            <Route path={ROUTES.student.reader(':topicId')} element={<ReaderPage />} />
          </Route>

          <Route element={<ExaminationLayout />}>
            <Route path={ROUTES.student.testAttempt(':testId', ':attemptId')} element={<ExaminationPlayerPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin', 'superadmin']} />}>
          <Route element={<AdminLayout />}>
            <Route path={ROUTES.admin.dashboard} element={<AdminDashboardPage />} />
            <Route path={ROUTES.admin.users} element={<UsersRolesPage />} />
            <Route path={ROUTES.admin.roles} element={<UsersRolesPage />} />
            <Route path={ROUTES.admin.courses} element={<CourseManagementPage />} />
            <Route path={ROUTES.admin.batches} element={<BatchManagementPage />} />
            <Route path={ROUTES.admin.enrollments} element={<BatchManagementPage />} />
            <Route path={ROUTES.admin.syllabus} element={<SyllabusManagementPage />} />
            <Route path={ROUTES.admin.content} element={<ContentManagementPage />} />
            <Route path={ROUTES.admin.questions} element={<QuestionBankPage />} />
            <Route path={ROUTES.admin.reviews} element={<ReviewQueuePage />} />
            <Route path={ROUTES.admin.tests} element={<TestBuilderListPage />} />
            <Route path={ROUTES.admin.testCreate} element={<TestBuilderPage />} />
            <Route path={ROUTES.admin.testEdit(':testId')} element={<TestBuilderPage />} />
            <Route path={ROUTES.admin.challenges} element={<ChallengeManagementPage />} />
            <Route path={ROUTES.admin.results} element={<AdminResultsPage />} />
            <Route path={ROUTES.admin.analytics} element={<AdminAnalyticsPage />} />
            <Route path={ROUTES.admin.feedback} element={<FeedbackInboxPage />} />
            <Route path={ROUTES.admin.chatModeration} element={<ChatModerationPage />} />
            <Route path={ROUTES.admin.settings} element={<AdminSettingsPage />} />
            <Route path={ROUTES.admin.auditLogs} element={<AuditLogsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
          <Route element={<FacultyLayout />}>
            <Route path={ROUTES.faculty.dashboard} element={<FacultyDashboardPage />} />
            <Route path={ROUTES.faculty.courses} element={<FacultyCoursesPage />} />
            <Route path={ROUTES.faculty.batches} element={<FacultyBatchesPage />} />
            <Route path={ROUTES.faculty.content} element={<ContentManagementPage />} />
            <Route path={ROUTES.faculty.questions} element={<QuestionBankPage />} />
            <Route path={ROUTES.faculty.reviews} element={<ReviewQueuePage />} />
            <Route path={ROUTES.faculty.tests} element={<TestBuilderListPage />} />
            <Route path={ROUTES.faculty.students} element={<FacultyStudentsPage />} />
            <Route path={ROUTES.faculty.feedback} element={<FeedbackInboxPage />} />
            <Route path={ROUTES.faculty.chat} element={<ChatModerationPage />} />
            <Route path={ROUTES.faculty.profile} element={<FacultyProfilePage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to={ROUTES.login} replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
