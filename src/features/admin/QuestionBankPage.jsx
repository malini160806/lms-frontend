import { useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { Copy, Trash2, History, HelpCircle } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useQuestionBankStore } from '@/store/questionBankStore'
import { auditLogs } from '@/data/mock/admin'
import { Button } from '@/components/ui/Button'
import { usePagination } from '@/utils/usePagination'
import { cn } from '@/utils/cn'

const DIFFICULTIES = ['easy', 'medium', 'hard']
const REVIEW_STATUSES = ['pending', 'verified', 'rejected']
const STATUS_CLASS = { pending: 'status-badge--warning', verified: 'status-badge--success', rejected: 'status-badge--danger' }

export default function QuestionBankPage() {
  const { bank, updateQuestion, duplicateQuestion, deleteQuestion } = useQuestionBankStore()
  const [difficultyFilter, setDifficultyFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [publishedFilter, setPublishedFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)

  const filtered = useMemo(() => {
    return bank.filter((q) => {
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false
      if (statusFilter !== 'All' && q.reviewStatus !== statusFilter) return false
      if (publishedFilter !== 'All' && String(q.published) !== publishedFilter) return false
      return true
    })
  }, [bank, difficultyFilter, statusFilter, publishedFilter])

  const selected = bank.find((q) => q.id === selectedId)
  const { pageItems, ...pagination } = usePagination(filtered, 10, `${difficultyFilter}|${statusFilter}|${publishedFilter}`)

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={HelpCircle} title="Question Bank" subtitle={`${bank.length} questions across all subjects`} />

      <div className="row row-gap-md row-wrap">
        <select className="select admin-filter-select" value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)}>
          <option>All</option>
          {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select className="select admin-filter-select--wide" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All</option>
          {REVIEW_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="select admin-filter-select" value={publishedFilter} onChange={(e) => setPublishedFilter(e.target.value)}>
          <option value="All">All (published)</option>
          <option value="true">Published</option>
          <option value="false">Unpublished</option>
        </select>
      </div>

      <div className="card">
        <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr><th>Question</th><th>Type</th><th>Difficulty</th><th>Status</th><th>Published</th><th></th></tr>
          </thead>
          <tbody>
            {pageItems.map((q) => (
              <tr key={q.id} className="card-interactive" onClick={() => setSelectedId(q.id)}>
                <td className="admin-question-cell">{q.text.slice(0, 70)}{q.text.length > 70 ? '…' : ''}</td>
                <td>{q.type.toUpperCase()}</td>
                <td>{q.difficulty}</td>
                <td><span className={cn('status-badge', STATUS_CLASS[q.reviewStatus])}>{q.reviewStatus}</span></td>
                <td>{q.published ? 'Yes' : 'No'}</td>
                <td onClick={(e) => e.stopPropagation()}>
                  <div className="row row-gap-sm">
                    <button className="btn btn-icon btn-ghost" onClick={() => { duplicateQuestion(q.id); toast.success('Question duplicated') }}><Copy size={16} /></button>
                    <button className="btn btn-icon btn-ghost" onClick={() => setPendingDeleteId(q.id)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty-state">
            <h2 className="heading-sm">No questions match these filters</h2>
            <p className="text-secondary">Try a different difficulty, review status or published filter.</p>
          </div>
        )}
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      <ConfirmDialog
        open={!!pendingDeleteId}
        title="Delete this question?"
        description="It will be removed from the question bank and any tests that reference it. This cannot be undone."
        confirmLabel="Delete question"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          deleteQuestion(pendingDeleteId)
          toast.success('Question deleted')
          setPendingDeleteId(null)
        }}
      />

      {selected && (
        <div className="admin-question-editor">
          <div className="card stack stack-md">
            <h2 className="heading-sm">Edit question</h2>
            <textarea className="textarea" value={selected.text} onChange={(e) => updateQuestion(selected.id, { text: e.target.value })} />

            <div className="row row-gap-md row-wrap">
              <select className="select admin-filter-select" value={selected.difficulty} onChange={(e) => updateQuestion(selected.id, { difficulty: e.target.value })}>
                {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
              </select>
              <input
                className="input admin-filter-input--sm"
                type="number"
                value={selected.examYear}
                onChange={(e) => updateQuestion(selected.id, { examYear: e.target.value === '' ? '' : Number(e.target.value) })}
                placeholder="Exam year"
              />
              <input className="input admin-filter-input--md" value={selected.source} onChange={(e) => updateQuestion(selected.id, { source: e.target.value })} placeholder="Source" />
            </div>

            {selected.type === 'numerical' ? (
              <div className="row row-gap-md">
                <input
                  className="input admin-filter-input--sm"
                  type="number"
                  value={selected.answerRange?.[0] ?? ''}
                  onChange={(e) => updateQuestion(selected.id, { answerRange: [e.target.value === '' ? '' : Number(e.target.value), selected.answerRange?.[1]] })}
                />
                <span className="text-secondary">to</span>
                <input
                  className="input admin-filter-input--sm"
                  type="number"
                  value={selected.answerRange?.[1] ?? ''}
                  onChange={(e) => updateQuestion(selected.id, { answerRange: [selected.answerRange?.[0], e.target.value === '' ? '' : Number(e.target.value)] })}
                />
              </div>
            ) : (
              <div className="stack stack-sm">
                {selected.options?.map((opt) => (
                  <div key={opt.key} className="row row-gap-sm">
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={selected.correct.includes(opt.key)}
                        onChange={() => {
                          const correct = selected.correct.includes(opt.key)
                            ? selected.correct.filter((k) => k !== opt.key)
                            : [...selected.correct, opt.key]
                          updateQuestion(selected.id, { correct })
                        }}
                      />
                      {opt.key}
                    </label>
                    <input
                      className="input flex-1-minw0"
                      value={opt.text}
                      onChange={(e) => updateQuestion(selected.id, {
                        options: selected.options.map((o) => (o.key === opt.key ? { ...o, text: e.target.value } : o)),
                      })}
                    />
                  </div>
                ))}
              </div>
            )}

            <textarea className="textarea" value={selected.explanation} onChange={(e) => updateQuestion(selected.id, { explanation: e.target.value })} placeholder="Explanation" />
            <Button onClick={() => toast.success('Question saved')}>Save changes</Button>
          </div>

          <div className="card stack stack-sm">
            <span className="row row-gap-sm text-caption"><History size={14} /> Audit log</span>
            {auditLogs.map((log) => (
              <div key={log.id} className="text-secondary">
                <strong>{log.actor}</strong> {log.action.toLowerCase()} <em>{log.target}</em> — {log.date}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
