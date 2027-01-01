import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ArrowLeft, PlayCircle, CheckCircle2, Play, UploadCloud, FileText, Download } from 'lucide-react'
import { lectureModules, assignments } from '@/data/mock/lectures'
import { useAssignmentStore } from '@/store/assignmentStore'
import { formatShortDate } from '@/utils/time'
import { cn } from '@/utils/cn'

const STATUS_LABEL = { pending: 'Pending', submitted: 'Submitted', reviewed: 'Reviewed', resubmit: 'Resubmit' }
const STATUS_CLASS = { pending: 'status-badge--warning', submitted: 'status-badge--info', reviewed: 'status-badge--success', resubmit: 'status-badge--danger' }

export default function LecturesPage() {
  const [selectedId, setSelectedId] = useState(lectureModules[0].lectures[0].id)
  const [mobileView, setMobileView] = useState('detail')
  const getAssignmentState = useAssignmentStore((s) => s.getAssignmentState)
  const allLectures = lectureModules.flatMap((m) => m.lectures)
  const selected = allLectures.find((l) => l.id === selectedId)
  const selectedModule = lectureModules.find((m) => m.lectures.some((l) => l.id === selectedId))
  const relatedAssignment = getAssignmentState(assignments.find((a) => a.lectureId === selected?.id))

  function openLecture(id) {
    setSelectedId(id)
    setMobileView('detail')
  }

  return (
    <>
      {/* ---------- MOBILE (flat single-lecture detail, matching the reference;
          the list below is an inferred screen - the export has no separate
          "pick a lecture" screen for this feature) ---------- */}
      <div className="lectures-mobile mobile-only">
        {mobileView === 'list' ? (
          <>
            <div className="lectures-mobile__hero">
              <h1 className="heading-md">Lectures &amp; Assignments</h1>
            </div>
            <div className="lectures-mobile__sheet">
              {lectureModules.map((module) => (
                <div key={module.id}>
                  <span className="text-caption">{module.name}</span>
                  <div className="stack stack-sm lecture-module-list">
                    {module.lectures.map((lec) => (
                      <button key={lec.id} className="lecture-row" onClick={() => openLecture(lec.id)}>
                        <div className="icon-tile icon-tile--video icon-tile--sm">
                          <PlayCircle size={16} strokeWidth={1.75} />
                        </div>
                        <div className="flex-1-minw0">
                          <div className="text-body">{lec.title}</div>
                          <div className="text-secondary">{lec.durationMinutes} min</div>
                        </div>
                        {lec.completed && <CheckCircle2 size={16} className="text-success" />}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="lectures-mobile__hero">
              <button type="button" className="btn btn-icon btn-secondary" aria-label="Back" onClick={() => setMobileView('list')}>
                <ArrowLeft size={20} strokeWidth={1.75} />
              </button>
              <div>
                <h1 className="heading-sm">Lectures &amp; Assignments</h1>
                <p className="text-caption text-caption--plain text-caption--primary">{selectedModule?.name}</p>
              </div>
            </div>
            <div className="lectures-mobile__sheet">
              <div className="lecture-resource-row">
                <div className="row row-gap-md">
                  <div className="icon-tile icon-tile--video">
                    <Play size={20} strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-body text-strong">{selected?.title}</div>
                    <div className="text-secondary">Video · {selected?.durationMinutes} mins</div>
                  </div>
                </div>
                {selected?.completed && <span className="status-badge status-badge--success">Watched</span>}
              </div>

              {selectedModule?.handout && (
                <div className="lecture-resource-row">
                  <div className="row row-gap-md">
                    <div className="icon-tile icon-tile--notes">
                      <FileText size={20} strokeWidth={1.75} />
                    </div>
                    <div>
                      <div className="text-body text-strong">{selectedModule.handout.title}</div>
                      <div className="text-secondary">PDF · {selectedModule.handout.sizeLabel}</div>
                    </div>
                  </div>
                  <Download size={20} className="text-secondary" />
                </div>
              )}

              {relatedAssignment && (
                <div className="lecture-assignment-card">
                  <div className="row-between">
                    <span className={cn('status-badge', STATUS_CLASS[relatedAssignment.status])}>
                      {STATUS_LABEL[relatedAssignment.status]}
                    </span>
                    <span className="text-secondary">Due {formatShortDate(relatedAssignment.dueDate)}</span>
                  </div>
                  <div>
                    <h2 className="heading-sm">{relatedAssignment.title}</h2>
                    {relatedAssignment.feedback && (
                      <p className="text-secondary lecture-feedback-quote">
                        Feedback: &ldquo;{relatedAssignment.feedback}&rdquo;
                      </p>
                    )}
                  </div>
                  <Link to={`/app/lectures/${selected.id}/assignment`} className="btn btn-primary btn-full">
                    {relatedAssignment.status === 'pending' ? 'Upload assignment' : 'Upload new submission'}
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="laptop-only stack stack-lg">
      <h1 className="heading-lg">Lectures &amp; Assignments</h1>

      <div className="lectures-layout">
        <div className="card stack stack-md lectures-layout__list">
          {lectureModules.map((module) => (
            <div key={module.id}>
              <span className="text-caption">{module.name}</span>
              <div className="stack stack-sm lecture-module-list">
                {module.lectures.map((lec) => (
                  <button
                    key={lec.id}
                    className={cn('lecture-row', lec.id === selectedId && 'is-selected')}
                    onClick={() => setSelectedId(lec.id)}
                  >
                    <div className="icon-tile icon-tile--video icon-tile--sm">
                      <PlayCircle size={16} strokeWidth={1.75} />
                    </div>
                    <div className="flex-1-minw0">
                      <div className="text-body">{lec.title}</div>
                      <div className="text-secondary">{lec.durationMinutes} min</div>
                    </div>
                    {lec.completed && <CheckCircle2 size={16} className="text-success" />}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="stack stack-lg lectures-layout__detail">
          <div className="video-player">
            <button
              type="button"
              className="video-player__play"
              aria-label="Play lecture"
              onClick={() => toast.info('Video playback is a demo-only preview.')}
            >
              <Play size={28} strokeWidth={0} fill="currentColor" />
            </button>
            <p className="video-player__title">{selected?.title}</p>
            <span className="video-player__time text-mono">
              {Math.round((selected?.durationMinutes ?? 0) / 3)}:00 / {selected?.durationMinutes}:00
            </span>
          </div>

          <div className="lectures-detail-grid">
            <div className="card stack stack-sm">
              <h3 className="heading-sm">Lecture Summary Notes</h3>
              <p className="text-secondary">
                Key takeaways from this lecture are added to your Study Notes automatically - visit the Syllabus
                tab to review the full written notes alongside the formulas and diagrams covered here.
              </p>
            </div>

            {relatedAssignment && (
              <Link to={`/app/lectures/${selected.id}/assignment`} className="card card-interactive stack stack-sm">
                <div className="row-between">
                  <h3 className="heading-sm flex-1-minw0">{relatedAssignment.title}</h3>
                  <span className={cn('status-badge', STATUS_CLASS[relatedAssignment.status])}>
                    {STATUS_LABEL[relatedAssignment.status]}
                  </span>
                </div>
                <div className="upload-tile">
                  <UploadCloud size={20} strokeWidth={1.75} />
                  <div>
                    <div className="text-body">Drop your PDF solution here or browse</div>
                    <div className="text-secondary">Due {formatShortDate(relatedAssignment.dueDate)}</div>
                  </div>
                </div>
                <span className="btn btn-primary btn-full">Upload assignment</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="card stack stack-md">
        <h2 className="heading-sm">All assignments</h2>
        {assignments.map((a) => {
          const current = getAssignmentState(a)
          return (
            <Link key={a.id} to={`/app/lectures/${a.lectureId}/assignment`} className="row-between assignment-row">
              <div>
                <div className="text-body text-strong">{current.title}</div>
                <div className="text-secondary">Due {formatShortDate(current.dueDate)}</div>
              </div>
              <span className={cn('status-badge', STATUS_CLASS[current.status])}>{STATUS_LABEL[current.status]}</span>
            </Link>
          )
        })}
      </div>
      </div>
    </>
  )
}
