import { useMemo, useState } from 'react'
import { Download, ListChecks, Target, TrendingDown, TrendingUp, Users } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { EmptyState } from '@/components/common/EmptyState'
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable'
import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useTestAdminStore } from '@/stores/useTestAdminStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { testResults } from '@/data/results'
import { formatDate, formatSecondsAsClock } from '@/utils/format'
import type { TestResult } from '@/types'

export function AdminResultsPage() {
  const courses = useAdminCatalogStore((s) => s.courses)
  const tests = useTestAdminStore((s) => s.tests)
  const users = useUserAdminStore((s) => s.users)

  const testsWithResults = tests.filter((t) => testResults.some((r) => r.testId === t.id))
  const [testId, setTestId] = useState(testsWithResults[0]?.id ?? '')

  const results = useMemo(() => testResults.filter((r) => r.testId === testId).sort((a, b) => a.rank - b.rank), [testId])
  const test = tests.find((t) => t.id === testId)
  const course = courses.find((c) => c.id === test?.courseId)

  const stats = useMemo(() => {
    if (results.length === 0) return null
    const scores = results.map((r) => r.score)
    const accuracy = results.reduce((sum, r) => sum + r.accuracy, 0) / results.length
    return {
      highest: Math.max(...scores),
      average: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
      lowest: Math.min(...scores),
      accuracy: Math.round(accuracy * 10) / 10,
    }
  }, [results])

  function exportCsv() {
    if (!test) return
    const header = ['Rank', 'Student', 'Score', 'Max Marks', 'Percentage', 'Accuracy', 'Time Taken']
    const rows = results.map((r) => {
      const student = users.find((u) => u.id === r.studentId)
      return [r.rank, student?.name ?? r.studentId, r.score, r.maxMarks, r.percentage, r.accuracy, formatSecondsAsClock(r.timeTakenSeconds)]
    })
    const csv = [header, ...rows].map((row) => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${test.title.replace(/\s+/g, '-').toLowerCase()}-results.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const columns: DataTableColumn<TestResult>[] = [
    { key: 'rank', header: 'Rank', cell: (r) => <span className="card-title">#{r.rank}</span> },
    {
      key: 'student',
      header: 'Student',
      cell: (r) => <span className="ui-table-cell-muted">{users.find((u) => u.id === r.studentId)?.name ?? r.studentId}</span>,
    },
    { key: 'score', header: 'Score', cell: (r) => <span className="ui-table-cell-muted">{r.score} / {r.maxMarks}</span> },
    { key: 'percentage', header: 'Percentage', cell: (r) => <span className="ui-table-cell-muted">{r.percentage}%</span> },
    { key: 'accuracy', header: 'Accuracy', cell: (r) => <span className="ui-table-cell-muted">{r.accuracy}%</span> },
    { key: 'time', header: 'Time Taken', cell: (r) => <span className="ui-table-cell-muted">{formatSecondsAsClock(r.timeTakenSeconds)}</span> },
    { key: 'date', header: 'Attempted', cell: (r) => <span className="ui-table-cell-muted">{formatDate(r.createdAt)}</span> },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Results & Analytics"
        description="Review test-wise, student-wise and batch-wise performance across the platform."
        actions={
          <Button variant="outline" onClick={exportCsv} disabled={!test}>
            <Download className="ui-button-icon" /> Export CSV
          </Button>
        }
      />

      <FormField label="Select Test">
        <Select value={testId} onValueChange={setTestId}>
          <SelectTrigger>
            <SelectValue placeholder="Select a test" />
          </SelectTrigger>
          <SelectContent>
            {testsWithResults.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      {!test || !stats ? (
        <EmptyState icon={ListChecks} title="No results available" description="Select a test that has been attempted by students." />
      ) : (
        <>
          <p className="card-subtitle">
            {course?.title} &middot; {results.length} attempts
          </p>
          <div className="grid-responsive-4">
            <StatCard label="Highest Score" value={stats.highest} icon={TrendingUp} tone="success" />
            <StatCard label="Average Score" value={stats.average} icon={Target} tone="info" />
            <StatCard label="Lowest Score" value={stats.lowest} icon={TrendingDown} tone="danger" />
            <StatCard label="Average Accuracy" value={`${stats.accuracy}%`} icon={Users} tone="default" />
          </div>

          <DataTable columns={columns} rows={results} getRowId={(r) => r.id} pageSize={15} emptyTitle="No attempts yet" />
        </>
      )}
    </PageContainer>
  )
}
