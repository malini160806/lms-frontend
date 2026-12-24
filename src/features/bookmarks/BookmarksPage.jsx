import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, X, FileQuestion } from 'lucide-react'
import { useBookmarkStore } from '@/store/bookmarkStore'
import { getQuestionById } from '@/data/mock/questions'
import { getAllTopics, getSubjectById } from '@/data/mock/subjects'
import { cn } from '@/utils/cn'

const TABS = ['Questions', 'Notes']

export default function BookmarksPage() {
  const [tab, setTab] = useState('Questions')
  const { questionIds, noteTopicIds, toggleQuestion, toggleNote } = useBookmarkStore()
  const topics = getAllTopics()

  const bookmarkedQuestions = questionIds.map((id) => getQuestionById(id)).filter(Boolean)
  const bookmarkedNotes = noteTopicIds
    .map((topicId) => topics.find((t) => t.id === topicId))
    .filter(Boolean)

  return (
    <div className="stack stack-lg">
      <h1 className="heading-lg">Bookmarks</h1>

      <div className="segmented-control" style={{ maxWidth: 280 }}>
        {TABS.map((t) => (
          <button key={t} className={cn('segmented-control__option', tab === t && 'is-active')} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Questions' ? (
        bookmarkedQuestions.length === 0 ? (
          <EmptyBookmarks label="questions" />
        ) : (
          <div className="stack stack-md">
            {bookmarkedQuestions.map((q) => {
              const subject = getSubjectById(q.subjectId)
              return (
                <div key={q.id} className="card row row-gap-md">
                  <div className="icon-tile icon-tile--notes">
                    <FileQuestion size={18} strokeWidth={1.75} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <span className="chip chip--primary">{subject?.name}</span>
                    <p className="text-body" style={{ marginTop: 'var(--space-2)' }}>{q.text}</p>
                  </div>
                  <Link to={`/app/practice/${q.topicId}`} className="btn btn-secondary btn-sm">Open</Link>
                  <button className="btn btn-icon btn-ghost" onClick={() => toggleQuestion(q.id)} aria-label="Remove bookmark">
                    <X size={16} />
                  </button>
                </div>
              )
            })}
          </div>
        )
      ) : bookmarkedNotes.length === 0 ? (
        <EmptyBookmarks label="notes" />
      ) : (
        <div className="stack stack-md">
          {bookmarkedNotes.map((topic) => {
            const subject = getSubjectById(topic.subjectId)
            return (
              <div key={topic.id} className="card row row-gap-md">
                <div className="icon-tile icon-tile--folder">
                  <Bookmark size={18} strokeWidth={1.75} />
                </div>
                <div style={{ flex: 1 }}>
                  <span className="chip chip--primary">{subject?.name}</span>
                  <p className="text-body" style={{ marginTop: 'var(--space-2)' }}>{topic.name}</p>
                </div>
                <Link to={`/app/notes/${topic.subjectId}/${topic.id}`} className="btn btn-secondary btn-sm">Open</Link>
                <button className="btn btn-icon btn-ghost" onClick={() => toggleNote(topic.id)} aria-label="Remove bookmark">
                  <X size={16} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function EmptyBookmarks({ label }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon"><Bookmark size={24} /></div>
      <h2 className="heading-sm">No saved {label} yet</h2>
      <p className="text-secondary">Tap the bookmark icon on any {label.slice(0, -1)} to save it here.</p>
    </div>
  )
}
