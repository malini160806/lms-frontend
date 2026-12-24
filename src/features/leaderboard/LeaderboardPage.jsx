import { useMemo, useState } from 'react'
import { Trophy } from 'lucide-react'
import { students } from '@/data/mock/users'
import { getBatchById } from '@/data/mock/courses'
import { useAuthStore } from '@/store/authStore'
import { Avatar } from '@/components/common/Avatar'
import { cn } from '@/utils/cn'

const BOARD_OPTIONS = ['GATE Civil Mock Test #4', "Today's Daily Challenge", 'Overall Batch Ranking']

export default function LeaderboardPage() {
  const user = useAuthStore((s) => s.user)
  const [board, setBoard] = useState(BOARD_OPTIONS[0])
  const batch = getBatchById(user?.batchId)

  const ranked = useMemo(() => {
    const peers = students.filter((s) => s.batchId === user?.batchId)
    const withMe = [
      ...peers,
      // Score chosen to land at rank #14 of 142, matching the dashboard's stat card.
      { id: user?.id, name: user?.name, accuracy: 81.4, score: 375 },
    ]
    return withMe
      .sort((a, b) => b.score - a.score)
      .map((s, i) => ({ ...s, rank: i + 1 }))
  }, [user])

  const top3 = ranked.slice(0, 3)
  const rest = ranked.slice(3, 20)
  const me = ranked.find((s) => s.id === user?.id)

  return (
    <div className="stack stack-lg">
      <div className="row-between row-wrap" style={{ gap: 'var(--space-3)' }}>
        <h1 className="heading-lg">Leaderboard</h1>
        <div className="row row-gap-sm">
          <select className="select" style={{ width: 220 }} value={board} onChange={(e) => setBoard(e.target.value)}>
            {BOARD_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          <span className="chip chip--primary">{batch?.name}</span>
        </div>
      </div>

      <div className="card">
        <div className="leaderboard-podium">
          {[top3[1], top3[0], top3[2]].filter(Boolean).map((s) => (
            <div key={s.id} className={cn('leaderboard-podium__item', `leaderboard-podium__item--${s.rank}`)}>
              <Avatar name={s.name} size={s.rank === 1 ? 'lg' : 'md'} />
              <span className="text-body" style={{ fontWeight: 700, textAlign: 'center' }}>{s.name}</span>
              <span className="text-secondary">{s.score} pts</span>
              <div className="leaderboard-podium__bar">
                {s.rank === 1 ? <Trophy size={20} /> : `#${s.rank}`}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card stack stack-sm">
        {rest.map((s) => (
          <div key={s.id} className={cn('leaderboard-row', s.id === user?.id && 'is-current-user')}>
            <span className="leaderboard-row__rank">#{s.rank}</span>
            <Avatar name={s.name} size="sm" />
            <span style={{ flex: 1 }}>{s.name}{s.id === user?.id && ' (You)'}</span>
            <span className="text-secondary">{s.accuracy}% accuracy</span>
            <span className="text-body" style={{ fontWeight: 700, width: 64, textAlign: 'right' }}>{s.score} pts</span>
          </div>
        ))}
      </div>

      {me && me.rank > 20 && (
        <div className="card">
          <div className={cn('leaderboard-row', 'is-current-user')}>
            <span className="leaderboard-row__rank">#{me.rank}</span>
            <Avatar name={me.name} size="sm" />
            <span style={{ flex: 1 }}>{me.name} (You)</span>
            <span className="text-secondary">{me.accuracy}% accuracy</span>
            <span className="text-body" style={{ fontWeight: 700 }}>{me.score} pts</span>
          </div>
        </div>
      )}
    </div>
  )
}
