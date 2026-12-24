import { useState } from 'react'
import { Medal, Minus, TrendingDown, TrendingUp, Trophy } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UserAvatar } from '@/components/common/UserAvatar'
import { leaderboardEntries } from '@/data/engagement'
import { useAuthStore } from '@/stores/useAuthStore'
import type { LeaderboardScope } from '@/types'

const SCOPES: { value: LeaderboardScope; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'course', label: 'Course' },
  { value: 'batch', label: 'Batch' },
]

export function LeaderboardPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const [scope, setScope] = useState<LeaderboardScope>('weekly')

  function renderLeaderboard(scopeValue: LeaderboardScope) {
    const entries = leaderboardEntries[scopeValue] ?? []
    const top3 = entries.slice(0, 3)
    const rest = entries.slice(3)

    return (
      <>
        <div className="leaderboard-podium">
          {[top3[1], top3[0], top3[2]].map((entry, idx) =>
            entry ? (
              <div className="podium-slot" data-rank={entry.rank} key={entry.studentId}>
                <UserAvatar name={entry.studentName} size={idx === 1 ? 'lg' : 'md'} />
                <p className="card-title">{entry.studentName}</p>
                <span className="podium-rank-badge">#{entry.rank}</span>
                <p className="text-caption">{entry.score} pts</p>
              </div>
            ) : (
              <div key={`empty-${idx}`} />
            ),
          )}
        </div>

        <div className="form-section">
          {rest.map((entry) => (
            <div className="leaderboard-row" key={entry.studentId} data-current-user={entry.studentId === currentUser?.id ? 'true' : undefined}>
              <span className="leaderboard-rank-number">{entry.rank}</span>
              <UserAvatar name={entry.studentName} size="sm" />
              <div className="leaderboard-row-info">
                <p className="activity-item-title">{entry.studentName}</p>
                <p className="activity-item-meta">{entry.accuracy}% accuracy</p>
              </div>
              <span className="text-section-title">{entry.score}</span>
              <span
                className="rank-movement"
                data-direction={entry.rankMovement > 0 ? 'up' : entry.rankMovement < 0 ? 'down' : 'same'}
              >
                {entry.rankMovement > 0 ? (
                  <TrendingUp className="stat-card-trend-icon" />
                ) : entry.rankMovement < 0 ? (
                  <TrendingDown className="stat-card-trend-icon" />
                ) : (
                  <Minus className="stat-card-trend-icon" />
                )}
                {Math.abs(entry.rankMovement)}
              </span>
            </div>
          ))}
        </div>
      </>
    )
  }

  return (
    <PageContainer>
      <PageHeader title="Leaderboard" description="See how you rank among your peers." />

      <Tabs value={scope} onValueChange={(v) => setScope(v as LeaderboardScope)}>
        <TabsList>
          {SCOPES.map((s) => (
            <TabsTrigger key={s.value} value={s.value}>
              {s.value === 'daily' && <Trophy className="ui-dropdown-item-icon" />}
              {s.value === 'weekly' && <Medal className="ui-dropdown-item-icon" />}
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {SCOPES.map((s) => (
          <TabsContent key={s.value} value={s.value}>
            {renderLeaderboard(s.value)}
          </TabsContent>
        ))}
      </Tabs>
    </PageContainer>
  )
}
