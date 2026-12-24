import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getTestById } from '@/data/mock/tests'
import { useExamStore } from '@/store/examStore'
import { Button } from '@/components/ui/Button'

export default function TestInstructionsPage() {
  const { testId } = useParams()
  const navigate = useNavigate()
  const test = getTestById(testId)
  const [accepted, setAccepted] = useState(false)
  const startAttempt = useExamStore((s) => s.startAttempt)

  if (!test) {
    return <div className="empty-state"><h2 className="heading-sm">Test not found</h2></div>
  }

  const totalQuestions = test.sections.reduce((s, sec) => s + sec.questionIds.length, 0)

  function handleStart() {
    startAttempt(test.id, test.durationMinutes)
    navigate(`/app/tests/${test.id}/player`)
  }

  return (
    <>
      {/* ---------- MOBILE ---------- */}
      <div className="instructions-mobile mobile-only">
        <header className="instructions-mobile__hero">
          <button className="btn btn-icon btn-secondary" aria-label="Back" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} strokeWidth={1.75} />
          </button>
          <div>
            <span className="text-caption">{test.scheduledLabel ?? 'Timed Test'}</span>
            <h1 className="heading-md">{test.title}</h1>
          </div>
        </header>
        <main className="instructions-mobile__sheet stack stack-lg">
          <InstructionsBody test={test} totalQuestions={totalQuestions} />
        </main>
        <footer className="instructions-mobile__footer">
          <label className="checkbox-row" style={{ marginBottom: 'var(--space-3)' }}>
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
            I accept the negative marking scheme above.
          </label>
          <Button fullWidth disabled={!accepted} onClick={handleStart}>Start test</Button>
        </footer>
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="form-container stack stack-lg laptop-only">
        <div>
          <span className="text-caption">Instructions</span>
          <h1 className="heading-lg">{test.title}</h1>
        </div>
        <InstructionsBody test={test} totalQuestions={totalQuestions} />
        <label className="checkbox-row">
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
          I have read and understood the instructions above, including the negative marking scheme.
        </label>
        <Button fullWidth disabled={!accepted} onClick={handleStart}>Start Test</Button>
      </div>
    </>
  )
}

function InstructionsBody({ test, totalQuestions }) {
  return (
    <>
      <div className="instructions-stat-row">
        <div className="instructions-stat"><span className="text-caption">Duration</span><span className="heading-sm">{test.durationMinutes}m</span></div>
        <div className="instructions-stat"><span className="text-caption">Questions</span><span className="heading-sm">{totalQuestions}</span></div>
        <div className="instructions-stat"><span className="text-caption">Marks</span><span className="heading-sm">{test.totalMarks}</span></div>
      </div>

      <div className="card stack stack-md">
        <h2 className="heading-sm">Sections &amp; negative marking</h2>
        <div className="stack">
          {test.sections.map((s, i) => (
            <div key={s.id} className="row-between" style={i > 0 ? { borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)', marginTop: 'var(--space-3)' } : undefined}>
              <div>
                <div className="text-body" style={{ fontWeight: 700 }}>{s.name}</div>
                <div className="text-secondary">{s.questionIds.length} Qs &middot; {s.marksPerQuestion} marks each</div>
              </div>
              <span className="chip chip--danger">
                {s.negativeMarkingFraction === 0 ? 'No negative' : `-1/${Math.round(1 / s.negativeMarkingFraction)} mark`}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card stack stack-sm" style={{ background: 'var(--color-primary-soft)', borderColor: 'var(--color-primary-border)' }}>
        <h2 className="heading-sm">Timer &amp; rules</h2>
        <ul className="stack stack-sm" style={{ listStyle: 'disc', paddingLeft: 'var(--space-5)' }}>
          <li className="text-secondary">Timer runs continuously and auto-submits at 00:00.</li>
          <li className="text-secondary">Explanations stay locked until you submit your attempt.</li>
          <li className="text-secondary">You may navigate freely between sections and change answers until you submit.</li>
          <li className="text-secondary">Use "Mark for review" to flag questions to revisit before submitting.</li>
        </ul>
      </div>
    </>
  )
}
