import { useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { Download, BarChart3 } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { tests } from '@/data/mock/tests'
import { generateAttempts, generateQuestionAccuracy, generateTestSummary } from '@/data/mock/resultsAnalytics'
import { Button } from '@/components/ui/Button'
import { usePagination } from '@/utils/usePagination'
import { useDismissableOverlay } from '@/utils/useDismissableOverlay'

export default function ResultsAnalyticsPage() {
  const completedTests = tests.filter((t) => t.status === 'completed')
  const [testId, setTestId] = useState(completedTests[0]?.id)
  const [search, setSearch] = useState('')
  const [voidedIds, setVoidedIds] = useState([])
  const [voidTarget, setVoidTarget] = useState(null)
  const [voidReason, setVoidReason] = useState('')

  const attempts = useMemo(() => generateAttempts(testId), [testId])
  const accuracyData = useMemo(() => generateQuestionAccuracy(testId), [testId])
  const summary = useMemo(() => generateTestSummary(testId), [testId])
  const visibleAttempts = attempts.filter((a) => a.studentName.toLowerCase().includes(search.toLowerCase()))
  const { pageItems: accuracyPage, ...accuracyPagination } = usePagination(accuracyData, 10, testId)
  const { pageItems: attemptsPage, ...attemptsPagination } = usePagination(visibleAttempts, 10, `${testId}|${search}`)

  function closeVoidDialog() {
    setVoidTarget(null)
    setVoidReason('')
  }
  const voidDialogRef = useDismissableOverlay(!!voidTarget, closeVoidDialog)

  function confirmVoid() {
    if (!voidReason.trim()) return
    setVoidedIds((ids) => [...ids, voidTarget])
    toast.success('Attempt voided')
    closeVoidDialog()
  }

  function exportCsv() {
    const rows = [
      ['Student', 'Score', 'Time taken (min)', 'Voided'],
      ...attempts.map((a) => [a.studentName, a.score, a.timeTakenMinutes, voidedIds.includes(a.id) ? 'Yes' : 'No']),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${testId}-results.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV exported')
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={BarChart3} title="Results & Analytics" subtitle="Per-test performance breakdown" />

      <div className="row row-gap-md row-wrap">
        <select className="select admin-results-test-select" value={testId} onChange={(e) => setTestId(e.target.value)}>
          {completedTests.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>
        <Button variant="secondary" onClick={exportCsv}><Download size={14} /> Export CSV</Button>
      </div>

      <div className="admin-metric-grid admin-metric-grid--4">
        <div className="admin-metric-card">
          <span className="text-caption">Total attempts</span>
          <span className="heading-md">{summary.totalAttempts}</span>
          <span className="status-badge status-badge--success admin-metric-card__badge">
            {summary.batchParticipationPercent}% batch participation
          </span>
        </div>
        <div className="admin-metric-card">
          <span className="text-caption">Average score</span>
          <span className="heading-md">
            {Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length * 10) / 10}
            <span className="text-secondary admin-metric-card__unit"> / 100</span>
          </span>
          <span className="text-secondary">Pass mark: {summary.passMark}.0</span>
        </div>
        <div className="admin-metric-card">
          <span className="text-caption">Overall accuracy</span>
          <span className="heading-md">{summary.overallAccuracyPercent}%</span>
          <span className="text-secondary">Avg time: {summary.avgTimeMinutes}m</span>
        </div>
        <div className="admin-metric-card">
          <span className="text-caption">Voided attempts</span>
          <span className="heading-md text-danger">{summary.tabSwitchViolations}</span>
          <span className="text-secondary">Tab-switch violations</span>
        </div>
      </div>

      <div className="admin-results-grid">
        <div className="card stack stack-md">
          <h2 className="heading-sm">Question-wise accuracy</h2>
          <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Q#</th><th>Topic</th><th>Accuracy</th></tr></thead>
            <tbody>
              {accuracyPage.map((q) => (
                <tr key={q.question}>
                  <td className="text-mono">{q.question}</td>
                  <td>{q.topic}</td>
                  <td>
                    <span className={`status-badge ${q.accuracy >= 60 ? 'status-badge--success' : 'status-badge--neutral'}`}>
                      {q.accuracy}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <Pagination {...accuracyPagination} onPageChange={accuracyPagination.setPage} onPageSizeChange={accuracyPagination.setPageSize} />
        </div>

        <div className="card stack stack-md">
          <div className="row-between row-wrap">
            <h2 className="heading-sm">Student attempts</h2>
            <input
              className="input admin-results-search"
              placeholder="Search student…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Student</th><th>Score</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {attemptsPage.map((a) => {
                const isVoided = voidedIds.includes(a.id) || a.voidReason
                return (
                  <tr key={a.id}>
                    <td>{a.studentName}</td>
                    <td className="text-mono">{a.score} / 100</td>
                    <td>
                      {isVoided ? (
                        <span className="status-badge status-badge--danger">Voided</span>
                      ) : (
                        <span className="status-badge status-badge--success">Valid</span>
                      )}
                      {a.voidReason && <div className="text-secondary">Reason: {a.voidReason}</div>}
                    </td>
                    <td>
                      {!isVoided && (
                        <button className="btn btn-secondary btn-sm" onClick={() => setVoidTarget(a.id)}>Void attempt</button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          </div>
          <Pagination {...attemptsPagination} onPageChange={attemptsPagination.setPage} onPageSizeChange={attemptsPagination.setPageSize} />
        </div>
      </div>

      {voidTarget && (
        <div className="modal-overlay" onClick={closeVoidDialog}>
          <div
            ref={voidDialogRef}
            className="modal-content modal-content--sm stack stack-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="void-attempt-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="void-attempt-title" className="heading-sm">Void attempt?</h3>
            <textarea
              className="textarea"
              aria-label="Reason for voiding this attempt"
              placeholder="Reason for voiding this attempt…"
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
            />
            <div className="row row-gap-md row-end">
              <Button variant="secondary" onClick={closeVoidDialog}>Cancel</Button>
              <Button variant="danger" disabled={!voidReason.trim()} onClick={confirmVoid}>Void attempt</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
