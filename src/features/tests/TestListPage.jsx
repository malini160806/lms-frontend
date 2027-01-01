import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardList, Clock, FileQuestion } from 'lucide-react'
import { tests } from '@/data/mock/tests'
import { useExamStore } from '@/store/examStore'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

const TAB_DEFS = [
  { key: 'live', label: 'Live' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
]

// A live test the student has already submitted moves to Completed - a
// static mock `status` field alone can't reflect that, so it's combined with
// examStore's persisted attempt to get each test's true current state.
function getEffectiveStatus(test, getAttempt) {
  if (test.status === 'live' && getAttempt(test.id)?.submitted) return 'completed'
  return test.status
}

export default function TestListPage() {
  const getAttempt = useExamStore((s) => s.getAttempt)
  const allTests = useMemo(
    () => tests.map((test) => ({ ...test, effectiveStatus: getEffectiveStatus(test, getAttempt) })),
    [getAttempt],
  )
  const countsByStatus = (status) => allTests.filter((t) => t.effectiveStatus === status).length
  const [tab, setTab] = useState(() => (countsByStatus('live') > 0 ? 'live' : 'upcoming'))
  const navigate = useNavigate()
  const visibleTests = allTests.filter((t) => t.effectiveStatus === tab)
  const counts = Object.fromEntries(TAB_DEFS.map((t) => [t.key, countsByStatus(t.key)]))

  return (
    <div className="stack stack-lg">
      <h1 className="heading-lg">Tests</h1>

      <div className="segmented-control test-list-tabs">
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

      {visibleTests.length === 0 ? (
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
          {visibleTests.map((test) => {
            const totalQuestions = test.sections.reduce((sum, s) => sum + s.questionIds.length, 0)
            const attempt = getAttempt(test.id)
            const inProgress = attempt && !attempt.submitted

            return (
              <div key={test.id} className="card stack stack-md test-list-card">
                <div className="row-between row-wrap">
                  <span className={cn('status-badge', test.effectiveStatus === 'live' ? 'status-badge--success' : 'status-badge--neutral')}>
                    {test.effectiveStatus === 'live' && <span className="exam-dot exam-dot--answered exam-dot--inline" />}
                    {test.effectiveStatus === 'live' ? 'Live now' : test.effectiveStatus === 'completed' ? 'Completed' : 'Upcoming'}
                  </span>
                  <span className="text-secondary">{test.scheduledLabel}</span>
                </div>

                <span className="heading-sm">{test.title}</span>

                <div className="row row-gap-md text-secondary row-wrap">
                  <span className="row row-gap-sm"><FileQuestion size={14} /> {totalQuestions} questions</span>
                  <span className="row row-gap-sm"><Clock size={14} /> {test.durationMinutes} min</span>
                  <span>{test.totalMarks} marks</span>
                </div>

                {test.effectiveStatus === 'completed' ? (
                  <Button fullWidth variant="secondary" onClick={() => navigate(`/app/tests/${test.id}/result`)}>View Result</Button>
                ) : inProgress ? (
                  <Button fullWidth onClick={() => navigate(`/app/tests/${test.id}/player`)}>Resume Test</Button>
                ) : test.effectiveStatus === 'live' ? (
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
