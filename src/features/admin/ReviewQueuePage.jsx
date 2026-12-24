import { useState } from 'react'
import { toast } from 'react-toastify'
import { CheckCircle2, XCircle } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { useQuestionBankStore } from '@/store/questionBankStore'
import { Button } from '@/components/ui/Button'

export default function ReviewQueuePage() {
  const { bank, reviewQuestion } = useQuestionBankStore()
  const pending = bank.filter((q) => q.reviewStatus === 'pending')
  const [selectedId, setSelectedId] = useState(pending[0]?.id)
  const [comment, setComment] = useState('')

  const selected = bank.find((q) => q.id === selectedId) ?? pending[0]

  function act(status) {
    if (!selected) return
    reviewQuestion(selected.id, status, comment)
    toast.success(status === 'verified' ? 'Question verified' : 'Question rejected')
    setComment('')
    const next = pending.filter((q) => q.id !== selected.id)[0]
    setSelectedId(next?.id)
  }

  return (
    <div className="stack stack-lg">
      <AdminTopbar title="Review Queue" subtitle={`${pending.length} questions pending verification`} />

      <div className="review-layout">
        <div className="stack stack-sm review-layout__list">
          {pending.length === 0 && <p className="text-secondary">No questions pending review.</p>}
          {pending.map((q) => (
            <button key={q.id} className={`review-row ${selected?.id === q.id ? 'is-selected' : ''}`} onClick={() => setSelectedId(q.id)}>
              {q.text.slice(0, 50)}{q.text.length > 50 ? '…' : ''}
            </button>
          ))}
        </div>

        {selected ? (
          <div className="card stack stack-lg review-layout__detail">
            <p className="text-body" style={{ fontSize: 'var(--text-lg)' }}>{selected.text}</p>
            {selected.type !== 'numerical' && (
              <div className="stack stack-sm">
                {selected.options.map((o) => (
                  <div key={o.key} className={`option-card ${selected.correct.includes(o.key) ? 'is-correct' : ''}`} style={{ cursor: 'default' }}>
                    <span className="option-card__badge">{o.key}</span>
                    <span>{o.text}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="card">
              <span className="text-caption">Explanation</span>
              <p className="text-secondary">{selected.explanation}</p>
            </div>
            <textarea className="textarea" placeholder="Reviewer comment…" value={comment} onChange={(e) => setComment(e.target.value)} />
            <div className="row row-gap-md">
              <Button variant="danger" onClick={() => act('rejected')}><XCircle size={16} /> Reject</Button>
              <Button onClick={() => act('verified')}><CheckCircle2 size={16} /> Verify</Button>
            </div>
          </div>
        ) : (
          <div className="empty-state"><h2 className="heading-sm">Queue is clear</h2></div>
        )}
      </div>
    </div>
  )
}
