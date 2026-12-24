import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog'
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable'
import { Button } from '@/components/ui/button'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useTestAdminStore } from '@/stores/useTestAdminStore'
import { formatDate, formatDurationMinutes } from '@/utils/format'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/constants/routes'
import type { FacultyProfile, Test } from '@/types'

export function TestBuilderListPage() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const isFaculty = currentUser?.role === 'faculty'
  const facultyCourseIds = isFaculty ? (currentUser as FacultyProfile).assignedCourseIds : null

  const courses = useAdminCatalogStore((s) => s.courses)
  const tests = useTestAdminStore((s) => s.tests)
  const deleteTest = useTestAdminStore((s) => s.deleteTest)
  const publishTest = useTestAdminStore((s) => s.publishTest)
  const updateTest = useTestAdminStore((s) => s.updateTest)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState<Test | null>(null)

  const scopedTests = facultyCourseIds ? tests.filter((t) => facultyCourseIds.includes(t.courseId)) : tests
  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'full-length', label: 'Full Length' },
    { value: 'subject', label: 'Subject' },
    { value: 'chapter', label: 'Chapter' },
    { value: 'previous-year', label: 'Previous Year' },
  ]

  const filteredTests = useMemo(
    () =>
      scopedTests
        .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
        .filter((t) => typeFilter === 'all' || t.type === typeFilter),
    [scopedTests, search, typeFilter],
  )

  function confirmDelete() {
    if (!deleteTarget) return
    deleteTest(deleteTarget.id)
    toast.success('Test deleted')
    setDeleteTarget(null)
  }

  function togglePublish(test: Test) {
    if (test.status === 'published') {
      updateTest(test.id, { status: 'draft' })
      toast.success('Test moved to draft')
    } else {
      publishTest(test.id)
      toast.success('Test published')
    }
  }

  const columns: DataTableColumn<Test>[] = [
    { key: 'title', header: 'Test', cell: (t) => <span className="card-title">{t.title}</span> },
    {
      key: 'course',
      header: 'Course',
      cell: (t) => <span className="ui-table-cell-muted">{courses.find((c) => c.id === t.courseId)?.title ?? '—'}</span>,
    },
    { key: 'type', header: 'Type', cell: (t) => <span className="ui-table-cell-muted">{t.type.replace('-', ' ')}</span> },
    { key: 'duration', header: 'Duration', cell: (t) => <span className="ui-table-cell-muted">{formatDurationMinutes(t.durationMinutes)}</span> },
    {
      key: 'questions',
      header: 'Questions',
      cell: (t) => <span className="ui-table-cell-muted">{t.sections.reduce((sum, s) => sum + s.questionIds.length, 0)}</span>,
    },
    { key: 'window', header: 'Window', cell: (t) => <span className="ui-table-cell-muted">{formatDate(t.startAt)} - {formatDate(t.endAt)}</span> },
    { key: 'status', header: 'Status', cell: (t) => <StatusBadge status={t.status} /> },
    {
      key: 'actions',
      header: '',
      cell: (t) => (
        <div className="ui-table-actions">
          <Button variant="ghost" size="icon" onClick={() => togglePublish(t)} aria-label="Toggle publish">
            {t.status === 'published' ? <EyeOff className="ui-button-icon" /> : <Eye className="ui-button-icon" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => navigate(ROUTES.admin.testEdit(t.id))} aria-label="Edit test">
            <Pencil className="ui-button-icon" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(t)} aria-label="Delete test">
            <Trash2 className="ui-button-icon" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Test Builder"
        description="Create and manage mock tests, subject tests and previous year papers."
        actions={
          <Button onClick={() => navigate(ROUTES.admin.testCreate)}>
            <Plus className="ui-button-icon" /> New Test
          </Button>
        }
      />

      <div className="management-toolbar">
        <div className="management-toolbar-row">
          <div className="management-toolbar-filters">
            <SearchInput value={search} onChange={setSearch} placeholder="Search tests..." />
            <FilterDropdown label="Type" options={typeOptions} value={typeFilter} onChange={setTypeFilter} />
          </div>
        </div>
        <DataTable columns={columns} rows={filteredTests} getRowId={(t) => t.id} pageSize={10} emptyTitle="No tests found" />
      </div>

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete test"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? Students will no longer be able to attempt this test.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}
