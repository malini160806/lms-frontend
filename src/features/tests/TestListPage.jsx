import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardList, Clock, FileQuestion } from 'lucide-react'
import { getTestsByStatus } from '@/data/mock/tests'
import { useExamStore } from '@/store/examStore'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

const TAB_DEFS = [
  { key: 'live', label: 'Live' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
]

export default function TestListPage() {
  const [tab, setTab] = useState(() => (getTestsByStatus('live').length > 0 ? 'live' : 'upcoming'))
  const navigate = useNavigate()
  const tests = getTestsByStatus(tab)
  const getAttempt = useExamStore((s) => s.getAttempt)
  const counts = Object.fromEntries(TAB_DEFS.map((t) => [t.key, getTestsByStatus(t.key).length]))

  return (
    <div className="stack stack-lg">
      <h1 className="heading-lg">Tests</h1>

      <div className="segmented-control" style={{ maxWidth: 420 }}>
        {TAB_DEFS.map((t) => (
          <button
            key={t.key}
            className={cn('segmented-control__option', tab === t.key && 'is-active')}
            onClick={() => setTab(t.key)}
          >
            {t.label} ({counts[t.key]})
          </button>
        ))}
      </div>

      {tests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">
            <ClipboardList size={24} strokeWidth={1.75} />
          </div>
          <h2 className="heading-sm">No {tab} tests</h2>
          <p className="text-secondary">
            {tab === 'upcoming' && "You're all caught up - new tests will appear here once scheduled."}
            {tab === 'live' && 'No tests are live right now. Check back during your batch\'s test window.'}
            {tab === 'completed' && "You haven't completed any tests yet."}
          </p>
        </div>
      ) : (
        <div className="stack stack-md">
          {tests.map((test) => {
            const totalQuestions = test.sections.reduce((sum, s) => sum + s.questionIds.length, 0)
            const attempt = getAttempt(test.id)
            const inProgress = attempt && !attempt.submitted

            return (
              <div key={test.id} className="card stack stack-md test-list-card">
                <div className="row-between row-wrap">
                  <span className={cn('status-badge', test.status === 'live' ? 'status-badge--success' : 'status-badge--neutral')}>
                    {test.status === 'live' && <span className="exam-dot exam-dot--answered" style={{ marginRight: 4 }} />}
                    {test.status === 'live' ? 'Live now' : test.status === 'completed' ? 'Completed' : 'Upcoming'}
                  </span>
                  <span className="text-secondary">{test.scheduledLabel}</span>
                </div>

                <span className="heading-sm">{test.title}</span>

                <div className="row row-gap-md text-secondary row-wrap">
                  <span className="row row-gap-sm"><FileQuestion size={14} /> {totalQuestions} questions</span>
                  <span className="row row-gap-sm"><Clock size={14} /> {test.durationMinutes} min</span>
                  <span>{test.totalMarks} marks</span>
                </div>

                {test.status === 'completed' ? (
                  <Button fullWidth variant="secondary" onClick={() => navigate(`/app/tests/${test.id}/result`)}>View Result</Button>
                ) : inProgress ? (
                  <Button fullWidth onClick={() => navigate(`/app/tests/${test.id}/player`)}>Resume Test</Button>
                ) : test.status === 'live' ? (
                  <Button fullWidth onClick={() => navigate(`/app/tests/${test.id}/instructions`)}>Start test</Button>
                ) : (
                  <Button fullWidth onClick={() => navigate(`/app/tests/${test.id}/instructions`)}>View Instructions</Button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
