import { useState } from 'react'
import { toast } from 'react-toastify'
import { Plus, Trash2, ArrowRight, ArrowLeft, Search, ClipboardList } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAdminStore } from '@/store/adminStore'
import { useQuestionBankStore } from '@/store/questionBankStore'
import { tests } from '@/data/mock/tests'
import { Button } from '@/components/ui/Button'
import { FormField, Input } from '@/components/ui/FormField'
import { usePagination } from '@/utils/usePagination'
import { cn } from '@/utils/cn'

const STEPS = ['Overview', 'Sections', 'Add questions', 'Review & publish']

export default function TestBuilderPage() {
  const { courses, batches, builtTests, publishTest, deleteBuiltTest } = useAdminStore()
  const { bank } = useQuestionBankStore()
  const [showWizard, setShowWizard] = useState(false)
  const [step, setStep] = useState(0)
  const [overview, setOverview] = useState({ name: '', courseId: courses[0]?.id, batchId: batches[0]?.id, durationMinutes: 45 })
  const [sections, setSections] = useState([{ id: 'sec-1', name: 'Civil Engineering', marksPerQuestion: 2, negativeMarkingFraction: 0.33, questionIds: [] }])
  const [search, setSearch] = useState('')
  const [activeSection, setActiveSection] = useState(0)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)

  const totalMarks = sections.reduce((sum, s) => sum + s.questionIds.length * s.marksPerQuestion, 0)
  const totalQuestions = sections.reduce((sum, s) => sum + s.questionIds.length, 0)
  const filteredBank = bank.filter((q) => q.text.toLowerCase().includes(search.toLowerCase()))
  const allTests = [...tests, ...builtTests]
  const { pageItems: testsPage, ...testsPagination } = usePagination(allTests, 10)

  function resetWizard() {
    setStep(0)
    setOverview({ name: '', courseId: courses[0]?.id, batchId: batches[0]?.id, durationMinutes: 45 })
    setSections([{ id: 'sec-1', name: 'Civil Engineering', marksPerQuestion: 2, negativeMarkingFraction: 0.33, questionIds: [] }])
  }

  function toggleQuestion(qId) {
    setSections((secs) =>
      secs.map((s, i) =>
        i !== activeSection
          ? s
          : { ...s, questionIds: s.questionIds.includes(qId) ? s.questionIds.filter((id) => id !== qId) : [...s.questionIds, qId] },
      ),
    )
  }

  function publish() {
    publishTest({
      id: `built-${Date.now()}`,
      title: overview.name || 'Untitled Test',
      courseId: overview.courseId,
      batchId: overview.batchId,
      durationMinutes: overview.durationMinutes,
      totalMarks,
      totalQuestions,
      sections,
      status: 'upcoming',
    })
    toast.success('Test published')
    setShowWizard(false)
    resetWizard()
  }

  if (!showWizard) {
    return (
      <div className="stack stack-lg">
        <AdminTopbar icon={ClipboardList} title="Test Builder" subtitle="Create and publish mock tests" />
        <div className="row-end">
          <Button onClick={() => setShowWizard(true)}><Plus size={16} /> Create test</Button>
        </div>
        <div className="card">
          <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Test</th><th>Questions</th><th>Marks</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {testsPage.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{t.sections?.reduce((s, sec) => s + sec.questionIds.length, 0)}</td>
                  <td>{t.totalMarks}</td>
                  <td><span className="status-badge status-badge--info">{t.status}</span></td>
                  <td>
                    {builtTests.some((b) => b.id === t.id) && (
                      <button className="btn btn-icon btn-ghost" onClick={() => setPendingDeleteId(t.id)}><Trash2 size={16} /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <Pagination {...testsPagination} onPageChange={testsPagination.setPage} onPageSizeChange={testsPagination.setPageSize} />
        </div>

        <ConfirmDialog
          open={!!pendingDeleteId}
          title="Delete this test?"
          description="Students will no longer see it in their test list. This cannot be undone."
          confirmLabel="Delete test"
          onCancel={() => setPendingDeleteId(null)}
          onConfirm={() => {
            deleteBuiltTest(pendingDeleteId)
            toast.success('Test deleted')
            setPendingDeleteId(null)
          }}
        />
      </div>
    )
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={ClipboardList} title="Test Builder" subtitle={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`} />

      <div className="row row-gap-sm">
        {STEPS.map((s, i) => (
          <span key={s} className={cn('chip', i === step && 'is-selected')}>{i + 1}. {s}</span>
        ))}
      </div>

      {step === 0 && (
        <div className="card stack stack-md test-builder-overview-card">
          <FormField label="Test name"><Input value={overview.name} onChange={(e) => setOverview({ ...overview, name: e.target.value })} /></FormField>
          <FormField label="Course">
            <select className="select" value={overview.courseId} onChange={(e) => setOverview({ ...overview, courseId: e.target.value })}>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Batch">
            <select className="select" value={overview.batchId} onChange={(e) => setOverview({ ...overview, batchId: e.target.value })}>
              {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </FormField>
          <FormField label="Duration (minutes)">
            <Input
              type="number"
              value={overview.durationMinutes}
              onChange={(e) => setOverview({ ...overview, durationMinutes: e.target.value === '' ? '' : Number(e.target.value) })}
            />
          </FormField>
        </div>
      )}

      {step === 1 && (
        <div className="card">
          <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Part name</th><th>Questions</th><th>Marks/Q</th><th>Negative</th><th></th></tr></thead>
            <tbody>
              {sections.map((s, i) => (
                <tr key={s.id}>
                  <td><Input value={s.name} onChange={(e) => setSections((secs) => secs.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} /></td>
                  <td>{s.questionIds.length}</td>
                  <td>
                    <Input
                      type="number"
                      value={s.marksPerQuestion}
                      onChange={(e) => setSections((secs) => secs.map((x, j) => j === i ? { ...x, marksPerQuestion: e.target.value === '' ? '' : Number(e.target.value) } : x))}
                    />
                  </td>
                  <td>
                    <Input
                      type="number"
                      step="0.01"
                      value={s.negativeMarkingFraction}
                      onChange={(e) => setSections((secs) => secs.map((x, j) => j === i ? { ...x, negativeMarkingFraction: e.target.value === '' ? '' : Number(e.target.value) } : x))}
                    />
                  </td>
                  <td>{sections.length > 1 && <button className="btn btn-icon btn-ghost" onClick={() => setSections((secs) => secs.filter((_, j) => j !== i))}><Trash2 size={14} /></button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <Button variant="secondary" className="test-builder-add-section-btn" onClick={() => setSections((s) => [...s, { id: `sec-${Date.now()}`, name: 'New section', marksPerQuestion: 1, negativeMarkingFraction: 0.33, questionIds: [] }])}>
            <Plus size={14} /> Add section
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="stack stack-md">
          <div className="row row-gap-md">
            <select className="select test-builder-section-select" value={activeSection} onChange={(e) => setActiveSection(Number(e.target.value))}>
              {sections.map((s, i) => <option key={s.id} value={i}>{s.name} ({s.questionIds.length} selected)</option>)}
            </select>
            <div className="input-group admin-search-group">
              <Search className="input-group__icon" size={18} />
              <input className="input" placeholder="Search question bank…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="card stack stack-sm question-picker-list">
            {filteredBank.map((q) => (
              <label key={q.id} className="checkbox-row question-picker-list__item">
                <input type="checkbox" checked={sections[activeSection].questionIds.includes(q.id)} onChange={() => toggleQuestion(q.id)} />
                {q.text.slice(0, 80)}
              </label>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card stack stack-md">
          <h2 className="heading-sm">{overview.name || 'Untitled Test'}</h2>
          <p className="text-secondary">{overview.durationMinutes} min · {totalQuestions} questions · {totalMarks} marks</p>
          <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Section</th><th>Questions</th><th>Marks</th></tr></thead>
            <tbody>
              {sections.map((s) => (
                <tr key={s.id}><td>{s.name}</td><td>{s.questionIds.length}</td><td>{s.questionIds.length * s.marksPerQuestion}</td></tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      <div className="row-between">
        <Button variant="secondary" onClick={() => (step === 0 ? setShowWizard(false) : setStep(step - 1))}>
          <ArrowLeft size={16} /> {step === 0 ? 'Cancel' : 'Back'}
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep(step + 1)}>Next <ArrowRight size={16} /></Button>
        ) : (
          <Button onClick={publish}>Publish test</Button>
        )}
      </div>
    </div>
  )
}
