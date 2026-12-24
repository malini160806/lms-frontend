import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, History, Sparkles, Trophy } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { challengeAttempts, dailyChallenges } from '@/data/engagement'
import { usePracticeStore } from '@/stores/usePracticeStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useAdminSettingsStore } from '@/stores/useAdminSettingsStore'
import { formatDate, formatDurationMinutes } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import type { StudentProfile } from '@/types'

export function DailyChallengePage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser) as StudentProfile | null
  const createSession = usePracticeStore((s) => s.createSession)
  const allowDailyChallenges = useAdminSettingsStore((s) => s.settings.allowDailyChallenges)

  const studentId = currentUser?.id ?? 'student-1'
  const todaysChallenge = dailyChallenges.find((c) => c.status === 'live') ?? dailyChallenges[dailyChallenges.length - 1]
  const myAttempts = useMemo(() => challengeAttempts.filter((a) => a.studentId === studentId), [studentId])
  const todaysAttempt = myAttempts.find((a) => a.challengeId === todaysChallenge?.id)
  const history = useMemo(
    () =>
      dailyChallenges
        .filter((c) => c.id !== todaysChallenge?.id)
        .map((challenge) => ({ challenge, attempt: myAttempts.find((a) => a.challengeId === challenge.id) }))
        .reverse(),
    [myAttempts, todaysChallenge?.id],
  )

  function startChallenge() {
    if (!todaysChallenge) return
    const id = createSession({ questionIds: todaysChallenge.questionIds, label: todaysChallenge.title })
    navigate(ROUTES.student.practiceSession(id))
  }

  if (!allowDailyChallenges) {
    return (
      <PageContainer>
        <PageHeader title="Daily Challenge" description="Attempt a fresh set of questions every day to build consistency." />
        <EmptyState
          icon={Sparkles}
          title="Daily challenges are currently unavailable"
          description="An administrator has temporarily disabled daily challenges platform-wide. Check back later."
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader title="Daily Challenge" description="Attempt a fresh set of questions every day to build consistency." />

      <div className="challenge-hero">
        <div className="dashboard-card-header">
          <span className="ui-badge" data-tone="brand">
            Today &middot; {todaysChallenge ? formatDate(todaysChallenge.date) : ''}
          </span>
          <div className="streak-pill">
            <Flame className="streak-pill-icon" />
            {currentUser?.studyStreak ?? 0} day streak
          </div>
        </div>
        {todaysChallenge && (
          <>
            <p className="challenge-hero-title">{todaysChallenge.title}</p>
            <p className="auth-showcase-text">
              {todaysChallenge.questionIds.length} questions &middot; {formatDurationMinutes(todaysChallenge.durationMinutes)}
            </p>
            {todaysAttempt ? (
              <div className="submit-confirm-summary">
                <div className="submit-confirm-summary-item">
                  <strong>{todaysAttempt.score}</strong>
                  <span>Score</span>
                </div>
                <div className="submit-confirm-summary-item">
                  <strong>#{todaysAttempt.rank}</strong>
                  <span>Rank</span>
                </div>
              </div>
            ) : (
              <Button variant="secondary" onClick={startChallenge}>
                <Sparkles className="ui-button-icon" />
                Start Today&apos;s Challenge
              </Button>
            )}
          </>
        )}
      </div>

      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <p className="dashboard-card-title">Challenge History</p>
          <History className="dashboard-card-icon" />
        </div>
        {history.length === 0 ? (
          <EmptyState title="No past challenges" />
        ) : (
          <div className="form-section">
            {history.map(({ challenge, attempt }) => (
              <div className="challenge-history-item" key={challenge.id}>
                <div>
                  <p className="activity-item-title">{challenge.title}</p>
                  <p className="activity-item-meta">{formatDate(challenge.date)}</p>
                </div>
                {attempt ? (
                  <div className="table-toolbar-filters">
                    <Trophy className="ui-dropdown-item-icon" />
                    <span className="text-body">
                      {attempt.score}/{attempt.maxScore} &middot; Rank #{attempt.rank}
                    </span>
                  </div>
                ) : (
                  <span className="status-badge" data-status="unattempted">
                    Missed
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  )
}
