import { useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ChevronLeft, ChevronRight, Bookmark, MessageCircleQuestion, CheckCircle2, Menu, ArrowLeft } from 'lucide-react'
import { getSubjectById } from '@/data/mock/subjects'
import { ContentBlockRenderer } from '@/components/common/ContentBlockRenderer'
import { useBookmarkStore } from '@/store/bookmarkStore'
import { useNotesProgressStore } from '@/store/notesProgressStore'
import { useContentStore } from '@/store/contentStore'
import { Button } from '@/components/ui/Button'
import { useDismissableOverlay } from '@/utils/useDismissableOverlay'
import { cn } from '@/utils/cn'

const FONT_LABELS = ['S', 'M', 'L', 'XL']
const FONT_CLASSES = ['reader-font-s', 'reader-font-m', 'reader-font-l', 'reader-font-xl']

// Groups a flat content-block array into sub-sections at each 'heading' block,
// so mobile can show them as the reference's "1. Sign Convention / 2. Point
// Load / 3. UDL" pill tabs (one section visible at a time) without requiring
// a content-model change - the heading blocks already mark section starts.
function splitIntoSections(blocks) {
  const sections = []
  for (const block of blocks) {
    if (block.type === 'heading' || sections.length === 0) {
      sections.push({ title: block.type === 'heading' ? block.text : 'Overview', blocks: [] })
    }
    sections[sections.length - 1].blocks.push(block)
  }
  return sections
}

export default function NotesReaderPage() {
  const { subjectId, topicId } = useParams()
  const navigate = useNavigate()
  const subject = getSubjectById(subjectId)
  const blocks = useContentStore((s) => s.getBlocks(topicId))
  const topicVisible = useContentStore((s) => s.isVisible(topicId))
  const [fontStep, setFontStep] = useState(1)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeSection, setActiveSection] = useState(0)
  const [sectionsTopicId, setSectionsTopicId] = useState(topicId)
  const { isNoteBookmarked, toggleNote } = useBookmarkStore()
  const { isTopicRead, markTopicRead } = useNotesProgressStore()
  const done = isTopicRead(topicId)
  const outlineDrawerRef = useDismissableOverlay(drawerOpen, () => setDrawerOpen(false))

  const sections = useMemo(() => splitIntoSections(blocks), [blocks])

  if (sectionsTopicId !== topicId) {
    setSectionsTopicId(topicId)
    setActiveSection(0)
  }

  const flatTopics = useMemo(
    () => subject?.units.flatMap((u) => u.topics.map((t) => ({ ...t, unitName: u.name }))) ?? [],
    [subject],
  )
  const currentIndex = flatTopics.findIndex((t) => t.id === topicId)
  const currentTopic = flatTopics[currentIndex]
  const prevTopic = flatTopics[currentIndex - 1]
  const nextTopic = flatTopics[currentIndex + 1]
  const bookmarked = isNoteBookmarked(topicId)

  function markDone() {
    markTopicRead(topicId)
    toast.success('Marked as read!')
  }

  const outline = (
    <nav className="reader-outline stack stack-sm">
      <span className="text-caption">{subject?.name}</span>
      {flatTopics.map((t) => (
        <Link
          key={t.id}
          to={`/app/notes/${subjectId}/${t.id}`}
          className={cn('reader-outline__item', t.id === topicId && 'is-active')}
          onClick={() => setDrawerOpen(false)}
        >
          {t.name}
        </Link>
      ))}
    </nav>
  )

  const fontToggle = (
    <div className="segmented-control reader-font-toggle">
      {FONT_LABELS.map((label, i) => (
        <button
          key={label}
          type="button"
          className={cn('segmented-control__option', i === fontStep && 'is-active')}
          onClick={() => setFontStep(i)}
        >
          {label}
        </button>
      ))}
    </div>
  )

  if (!topicVisible) {
    return (
      <div className="empty-state">
        <h2 className="heading-sm">This topic isn't available yet</h2>
        <p className="text-secondary">Your instructor hasn't published these notes. Check back soon.</p>
        <Button variant="secondary" onClick={() => navigate('/app/syllabus')}>Back to syllabus</Button>
      </div>
    )
  }

  const article = (
    <div className={FONT_CLASSES[fontStep]}>
      <ContentBlockRenderer blocks={blocks} />

      <div className="row-between laptop-only reader-nav-row">
        <Button
          variant="secondary"
          disabled={!prevTopic}
          onClick={() => prevTopic && navigate(`/app/notes/${subjectId}/${prevTopic.id}`)}
        >
          <ChevronLeft size={16} /> Previous
        </Button>

        <Button variant={done ? 'secondary' : 'primary'} onClick={markDone} disabled={done}>
          <CheckCircle2 size={16} strokeWidth={1.75} /> {done ? 'Marked as done' : 'Mark section as done'}
        </Button>

        <Button
          disabled={!nextTopic}
          onClick={() => nextTopic && navigate(`/app/notes/${subjectId}/${nextTopic.id}`)}
        >
          Next <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  )

  return (
    <>
      {/* ---------- MOBILE ---------- */}
      <div className="reader-mobile mobile-only">
        <header className="reader-mobile__hero">
          <div className="row-between">
            <button className="btn btn-icon btn-secondary" onClick={() => navigate(-1)} aria-label="Back">
              <ArrowLeft size={18} strokeWidth={1.75} />
            </button>
            {fontToggle}
            <button
              className={cn('btn btn-icon btn-secondary', bookmarked && 'is-active')}
              onClick={() => toggleNote(topicId)}
              aria-label="Bookmark"
            >
              <Bookmark size={18} strokeWidth={1.75} fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div>
            <span className="text-caption">{currentTopic?.unitName}</span>
            <h1 className="heading-sm">{currentTopic?.name}</h1>
          </div>
        </header>
        <main className={cn('reader-mobile__sheet', FONT_CLASSES[fontStep])}>
          {sections.length > 1 && (
            <div className="pill-tab-row">
              {sections.map((section, i) => (
                <button
                  key={section.title}
                  type="button"
                  className={cn('pill-tab', i === activeSection && 'is-active')}
                  onClick={() => setActiveSection(i)}
                >
                  {i + 1}. {section.title}
                </button>
              ))}
            </div>
          )}
          <ContentBlockRenderer blocks={sections[activeSection]?.blocks ?? blocks} />
        </main>
        <footer className="reader-mobile__footer">
          <button className="btn btn-secondary" onClick={() => toast.info('A tutor will respond to your doubt within 24 hours.')}>
            <MessageCircleQuestion size={16} strokeWidth={1.75} /> Doubt
          </button>
          <button className="btn btn-primary flex-1-minw0" onClick={markDone} disabled={done}>
            <CheckCircle2 size={16} strokeWidth={1.75} /> {done ? 'Marked as done' : 'Mark section as done'}
          </button>
        </footer>
      </div>

      {/* ---------- LAPTOP ---------- */}
      <div className="stack stack-lg laptop-only">
        <div className="reader-toolbar row-between">
          <div className="row row-gap-sm">
            <button className="btn btn-icon btn-ghost" onClick={() => setDrawerOpen(true)} aria-label="Chapters">
              <Menu size={20} strokeWidth={1.75} />
            </button>
            <div>
              <span className="text-caption">{currentTopic?.unitName}</span>
              <h1 className="heading-sm">{currentTopic?.name}</h1>
            </div>
          </div>
          <div className="row row-gap-sm">
            {fontToggle}
            <button
              className={cn('btn btn-icon', bookmarked ? 'btn-primary' : 'btn-ghost')}
              onClick={() => toggleNote(topicId)}
              aria-label="Bookmark"
            >
              <Bookmark size={18} strokeWidth={1.75} fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
            <Button variant="secondary" size="sm" onClick={() => toast.info('A tutor will respond to your doubt within 24 hours.')}>
              <MessageCircleQuestion size={16} strokeWidth={1.75} /> Ask a doubt
            </Button>
          </div>
        </div>

        <div className="reader-layout">
          <div className="laptop-only">{outline}</div>
          {article}
        </div>
      </div>

      {drawerOpen && (
        <div className="modal-overlay" onClick={() => setDrawerOpen(false)}>
          <div
            ref={outlineDrawerRef}
            className="sheet-content reader-mobile__drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Chapters"
            onClick={(e) => e.stopPropagation()}
          >
            {outline}
          </div>
        </div>
      )}
    </>
  )
}
