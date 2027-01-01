import { useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ArrowLeft, Upload, FileCheck2, MessageSquareText } from 'lucide-react'
import { assignments } from '@/data/mock/lectures'
import { useAssignmentStore } from '@/store/assignmentStore'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { formatShortDate } from '@/utils/time'

const STATUS_LABEL = { pending: 'Pending', submitted: 'Submitted', reviewed: 'Reviewed', resubmit: 'Resubmit' }
const STATUS_CLASS = { pending: 'status-badge--warning', submitted: 'status-badge--info', reviewed: 'status-badge--success', resubmit: 'status-badge--danger' }

export default function AssignmentsPage() {
  const { lectureId } = useParams()
  const getAssignmentState = useAssignmentStore((s) => s.getAssignmentState)
  const submitAssignment = useAssignmentStore((s) => s.submitAssignment)
  const assignment = getAssignmentState(assignments.find((a) => a.lectureId === lectureId))
  const inputRef = useRef(null)

  if (!assignment) {
    return (
      <div className="empty-state">
        <h2 className="heading-sm">No assignment for this lecture</h2>
        <Link to="/app/lectures" className="btn btn-secondary">Back to lectures</Link>
      </div>
    )
  }

  const { status, submittedFile: fileName } = assignment

  function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    submitAssignment(lectureId, file.name)
    toast.success('Assignment submitted!')
  }

  return (
    <div className="form-container stack stack-lg">
      <Link to="/app/lectures" className="row row-gap-sm text-secondary">
        <ArrowLeft size={16} /> Back to lectures
      </Link>

      <div className="row-between">
        <h1 className="heading-lg">{assignment.title}</h1>
        <span className={cn('status-badge', STATUS_CLASS[status])}>{STATUS_LABEL[status]}</span>
      </div>

      <div className="card stack stack-md">
        <span className="text-caption">Description</span>
        <p className="text-secondary">{assignment.description}</p>
        <span className="text-secondary">Due {formatShortDate(assignment.dueDate)}</span>
      </div>

      <div className="card stack stack-md">
        <span className="text-caption">Your submission</span>
        <div
          className={cn('upload-tile', fileName && 'has-file')}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
        >
          {fileName ? <FileCheck2 size={20} strokeWidth={1.75} /> : <Upload size={20} strokeWidth={1.75} />}
          <div>
            <div className="text-body">{fileName ?? 'Click to select a file'}</div>
            <div className="text-secondary">PDF, JPG or PNG up to 10MB (demo upload - not stored)</div>
          </div>
        </div>
        <input ref={inputRef} type="file" hidden onChange={handleFile} />
        <Button onClick={() => inputRef.current?.click()}>{fileName ? 'Replace file' : 'Upload file'}</Button>
      </div>

      {assignment.feedback && (
        <div className="card stack stack-sm">
          <span className="row row-gap-sm text-caption"><MessageSquareText size={14} /> Reviewer feedback</span>
          <p className="text-secondary">{assignment.feedback}</p>
        </div>
      )}
    </div>
  )
}
