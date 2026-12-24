import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardList, Clock, FileQuestion, ListChecks } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { EmptyState } from '@/components/common/EmptyState'
import { DifficultyBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { tests } from '@/data/tests'
import { getAttemptsForStudent } from '@/data/results'
import { useAuthStore } from '@/stores/useAuthStore'
import { useExamStore } from '@/stores/useExamStore'
import { formatDurationMinutes } from '@/utils/format'
import { ROUTES } from '@/constants/routes'
import type { TestType } from '@/types'

const TYPE_LABELS: Record<TestType, string> = {
  'full-length': 'Full Length',
  subject: 'Subject Test',
  chapter: 'Chapter Test',
  'previous-year': 'Previous Year',
}

export function TestListPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const studentId = currentUser?.id ?? 'student-1'
  const attempts = getAttemptsForStudent(studentId)
  const liveAttempts = useExamStore((s) => s.attempts)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'full-length', label: 'Full Length' },
    { value: 'subject', label: 'Subject Test' },
    { value: 'chapter', label: 'Chapter Test' },
    { value: 'previous-year', label: 'Previous Year' },
  ]

  const filtered = useMemo(
    () =>
      tests
        .filter((t) => t.status === 'published')
        .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
        .filter((t) => typeFilter === 'all' || t.type === typeFilter),
    [search, typeFilter],
  )

  function getAttemptStatus(testId: string) {
    const submitted = attempts.find((a) => a.testId === testId)
    const inProgress = Object.values(liveAttempts).find((a) => a.testId === testId && a.studentId === studentId && a.status === 'in-progress')
    if (inProgress) return { label: 'Resume', attemptId: inProgress.id, submitted: false }
    if (submitted) return { label: 'View Result', attemptId: submitted.id, submitted: true }
    return { label: 'Start Test', attemptId: undefined, submitted: false }
  }

  function renderList(testList: typeof tests) {
    if (testList.length === 0) return <EmptyState icon={ClipboardList} title="No tests found" />
    return (
      <div className="grid-responsive-3">
        {testList.map((test) => {
          const status = getAttemptStatus(test.id)
          return (
            <div className="test-card" key={test.id}>
              <div className="card-header">
                <div>
                  <p className="card-title">{test.title}</p>
                  <p className="card-subtitle">{TYPE_LABELS[test.type]}</p>
                </div>
                <DifficultyBadge difficulty={test.difficulty === 'mixed' ? 'medium' : test.difficulty} />
              </div>
              <div className="course-card-meta-row">
                <span className="course-card-meta-item">
                  <FileQuestion className="course-card-meta-icon" />
                  {test.sections.reduce((sum, s) => sum + s.questionIds.length, 0)} questions
                </span>
                <span className="course-card-meta-item">
                  <Clock className="course-card-meta-icon" />
                  {formatDurationMinutes(test.durationMinutes)}
                </span>
                <span className="course-card-meta-item">
                  <ListChecks className="course-card-meta-icon" />
                  {test.totalMarks} marks
                </span>
              </div>
              <Button
                fullWidth
                variant={status.submitted ? 'secondary' : 'primary'}
                onClick={() => {
                  if (status.submitted && status.attemptId) {
                    navigate(ROUTES.student.results(status.attemptId))
                  } else if (status.attemptId) {
                    navigate(ROUTES.student.testAttempt(test.id, status.attemptId))
                  } else {
                    navigate(ROUTES.student.testInstructions(test.id))
                  }
                }}
              >
                {status.label}
              </Button>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <PageContainer>
      <PageHeader title="Tests" description="Attempt full-length mocks, subject tests, chapter tests and previous year papers." />

      <div className="course-filter-bar">
        <SearchInput value={search} onChange={setSearch} placeholder="Search tests..." />
        <FilterDropdown label="Type" options={typeOptions} value={typeFilter} onChange={setTypeFilter} />
      </div>

      <Tabs defaultValue="available">
        <TabsList>
          <TabsTrigger value="available">Available</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>
        <TabsContent value="available">{renderList(filtered.filter((t) => !attempts.some((a) => a.testId === t.id)))}</TabsContent>
        <TabsContent value="completed">{renderList(filtered.filter((t) => attempts.some((a) => a.testId === t.id)))}</TabsContent>
      </Tabs>
    </PageContainer>
  )
}
