import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Clock, FileQuestion, Flag, MinusCircle } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { tests } from '@/data/tests'
import { useAuthStore } from '@/stores/useAuthStore'
import { useExamStore } from '@/stores/useExamStore'
import { formatDurationMinutes } from '@/utils/format'
import { ROUTES } from '@/constants/routes'

export function TestInstructionsPage() {
  const { testId } = useParams<{ testId: string }>()
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const startAttempt = useExamStore((s) => s.startAttempt)
  const [agreed, setAgreed] = useState(false)

  const test = tests.find((t) => t.id === testId)

  if (!test) {
    return (
      <PageContainer>
        <EmptyState title="Test not found" />
      </PageContainer>
    )
  }

  const totalQuestions = test.sections.reduce((sum, s) => sum + s.questionIds.length, 0)

  function handleStart() {
    const studentId = currentUser?.id ?? 'student-1'
    const attemptId = startAttempt(test!, studentId)
    navigate(ROUTES.student.testAttempt(test!.id, attemptId))
  }

  return (
    <PageContainer>
      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <div>
            <p className="text-page-title">{test.title}</p>
            <p className="card-subtitle">{test.description}</p>
          </div>
        </div>

        <div className="grid-responsive-4">
          <div className="stat-card">
            <div>
              <p className="stat-card-value">{totalQuestions}</p>
              <p className="stat-card-label">Total Questions</p>
            </div>
            <div className="stat-card-icon-wrap">
              <FileQuestion className="stat-card-icon" />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <p className="stat-card-value">{test.totalMarks}</p>
              <p className="stat-card-label">Total Marks</p>
            </div>
            <div className="stat-card-icon-wrap" data-tone="success">
              <CheckCircle2 className="stat-card-icon" />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <p className="stat-card-value">{formatDurationMinutes(test.durationMinutes)}</p>
              <p className="stat-card-label">Duration</p>
            </div>
            <div className="stat-card-icon-wrap" data-tone="warning">
              <Clock className="stat-card-icon" />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <p className="stat-card-value">-{test.negativeMarksDefault.toFixed(2)}</p>
              <p className="stat-card-label">Negative Marking</p>
            </div>
            <div className="stat-card-icon-wrap" data-tone="danger">
              <MinusCircle className="stat-card-icon" />
            </div>
          </div>
        </div>

        <div className="form-section">
          <p className="card-title">Examination Rules</p>
          <ul className="form-section">
            <li className="text-body">Each correct answer awards +{test.positiveMarksDefault} mark(s).</li>
            <li className="text-body">Each incorrect answer deducts -{test.negativeMarksDefault.toFixed(2)} mark(s). Unattempted questions are not penalized.</li>
            <li className="text-body">You can navigate freely between questions using Save &amp; Next, Previous, or the question palette.</li>
            <li className="text-body">Use &quot;Mark for Review&quot; to flag questions you want to revisit before submission.</li>
            <li className="text-body">The test will auto-submit when the timer reaches zero.</li>
            <li className="text-body">Do not refresh excessively — your progress and timer are saved automatically.</li>
          </ul>
        </div>

        <div className="form-section">
          <p className="card-title">Question Palette Legend</p>
          <div className="question-palette-legend">
            <span className="question-palette-legend-item">
              <span className="question-palette-legend-swatch" data-state="not-visited">0</span>
              Not Visited
            </span>
            <span className="question-palette-legend-item">
              <span className="question-palette-legend-swatch" data-state="not-answered">0</span>
              Not Answered
            </span>
            <span className="question-palette-legend-item">
              <span className="question-palette-legend-swatch" data-state="answered">0</span>
              Answered
            </span>
            <span className="question-palette-legend-item">
              <span className="question-palette-legend-swatch" data-state="marked-for-review">0</span>
              Marked for Review
            </span>
            <span className="question-palette-legend-item">
              <span className="question-palette-legend-swatch" data-state="answered-marked-for-review">0</span>
              Answered &amp; Marked
            </span>
          </div>
        </div>

        <div className="explanation-panel" data-tone="warning">
          <AlertCircle className="ui-button-icon" />
          <span>This is a frontend simulation. Timer and scoring run locally in your browser for demo purposes.</span>
        </div>

        <label className="checkbox-row">
          <Checkbox checked={agreed} onCheckedChange={(checked) => setAgreed(checked === true)} />
          <span className="text-body">
            I have read and understood the instructions. I agree to adhere to the examination rules and declare that I will not
            use any unfair means during this test.
          </span>
        </label>

        <div className="card-footer">
          <Button variant="ghost" onClick={() => navigate(ROUTES.student.tests)}>
            <Flag className="ui-button-icon" />
            Back to tests
          </Button>
          <Button disabled={!agreed} onClick={handleStart}>
            Start Test
          </Button>
        </div>
      </div>
    </PageContainer>
  )
}
