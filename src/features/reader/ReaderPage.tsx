import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  FileQuestion,
  Flag,
  Maximize,
  Menu,
  Minimize,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { ContentBlockRenderer } from '@/components/common/ContentBlockRenderer'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { chapters, getMaterialByTopic, getTopicsByChapter, subjects, topics } from '@/data'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCourseStore } from '@/stores/useCourseStore'
import { useReaderStore } from '@/stores/useReaderStore'
import { useBookmarkStore } from '@/stores/useBookmarkStore'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/utils/toast'

export function ReaderPage() {
  const { topicId } = useParams<{ topicId: string }>()
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const studentId = currentUser?.id ?? 'student-1'

  const zoomLevel = useReaderStore((s) => s.zoomLevel)
  const setZoom = useReaderStore((s) => s.setZoom)
  const saveProgress = useReaderStore((s) => s.saveProgress)
  const markTopicComplete = useCourseStore((s) => s.markTopicComplete)
  const markChapterComplete = useCourseStore((s) => s.markChapterComplete)
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark)
  const isBookmarked = useBookmarkStore((s) => s.isBookmarked)
  const hydrateSeed = useBookmarkStore((s) => s.hydrateSeed)

  const [mobileTocOpen, setMobileTocOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    hydrateSeed()
  }, [hydrateSeed])

  const topic = topics.find((t) => t.id === topicId)
  const chapter = topic ? chapters.find((c) => c.id === topic.chapterId) : undefined
  const subject = chapter ? subjects.find((s) => s.id === chapter.subjectId) : undefined
  const material = topic ? getMaterialByTopic(topic.id) : undefined
  const chapterTopics = chapter ? getTopicsByChapter(chapter.id) : []
  const topicIndex = chapterTopics.findIndex((t) => t.id === topicId)
  const prevTopic = topicIndex > 0 ? chapterTopics[topicIndex - 1] : undefined
  const nextTopic = topicIndex >= 0 && topicIndex < chapterTopics.length - 1 ? chapterTopics[topicIndex + 1] : undefined

  const materialId = material?.id ?? ''
  const bookmarked = topic ? isBookmarked(studentId, 'page', materialId) : false

  function handleScroll() {
    const el = contentRef.current
    if (!el || !material) return
    const scrollTop = window.scrollY - el.offsetTop
    const scrollable = el.scrollHeight - window.innerHeight
    const percent = scrollable > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / scrollable) * 100))) : 100
    saveProgress(studentId, material.id, material.blocks[material.blocks.length - 1]?.id ?? '', percent)
  }

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [material?.id])

  function handleToggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true))
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false))
    }
  }

  function handleMarkComplete() {
    if (!topic || !chapter) return
    markTopicComplete(studentId, topic.id)
    const allComplete = chapterTopics.every((t) => t.id === topic.id || useCourseStore.getState().isTopicComplete(studentId, t.id))
    if (allComplete) markChapterComplete(studentId, chapter.id)
    toast.success('Topic marked as complete!')
    if (nextTopic) navigate(ROUTES.student.reader(nextTopic.id))
  }

  const tocContent = useMemo(
    () => (
      <>
        <p className="card-title">{subject?.name}</p>
        <div className="syllabus-topic-list">
          {chapterTopics.map((t) => (
            <button
              key={t.id}
              className="syllabus-topic-link"
              data-complete={t.id === topicId ? 'true' : undefined}
              onClick={() => {
                navigate(ROUTES.student.reader(t.id))
                setMobileTocOpen(false)
              }}
            >
              <span className="syllabus-topic-meta">{t.name}</span>
            </button>
          ))}
        </div>
      </>
    ),
    [chapterTopics, navigate, subject?.name, topicId],
  )

  if (!topic || !chapter || !material) {
    return (
      <div className="reader-main">
        <EmptyState title="Study material not found" />
      </div>
    )
  }

  return (
    <>
      <div className="reader-toc-panel">{tocContent}</div>

      <Sheet open={mobileTocOpen} onOpenChange={setMobileTocOpen}>
        <SheetContent side="left">{tocContent}</SheetContent>
      </Sheet>

      <div className="reader-main">
        <div className="reader-toolbar">
          <div className="reader-toolbar-group">
            <button className="icon-button-circle hide-desktop" onClick={() => setMobileTocOpen(true)} aria-label="Open chapters">
              <Menu className="ui-button-icon" />
            </button>
            <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.student.syllabus(subject?.courseId ?? 'course-1'))}>
              <X className="ui-button-icon" />
              Close
            </Button>
          </div>
          <p className="text-section-title hide-mobile">{chapter.name}</p>
          <div className="reader-toolbar-group">
            <button className="icon-button-circle" onClick={() => setZoom(zoomLevel - 10)} aria-label="Zoom out">
              <ZoomOut className="ui-button-icon" />
            </button>
            <span className="text-caption">{zoomLevel}%</span>
            <button className="icon-button-circle" onClick={() => setZoom(zoomLevel + 10)} aria-label="Zoom in">
              <ZoomIn className="ui-button-icon" />
            </button>
            <button
              className="icon-button-circle"
              onClick={() => {
                toggleBookmark({ studentId, type: 'page', refId: materialId, title: material.title, subjectId: subject?.id ?? '' })
                toast.success(bookmarked ? 'Bookmark removed' : 'Page bookmarked')
              }}
              aria-label="Bookmark this page"
            >
              {bookmarked ? <BookmarkCheck className="ui-button-icon" /> : <Bookmark className="ui-button-icon" />}
            </button>
            <button className="icon-button-circle hide-mobile" onClick={handleToggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize className="ui-button-icon" /> : <Maximize className="ui-button-icon" />}
            </button>
            <button className="icon-button-circle" onClick={() => navigate(ROUTES.student.feedback)} aria-label="Report content issue">
              <Flag className="ui-button-icon" />
            </button>
          </div>
        </div>

        <div className="reader-content-area" ref={contentRef} style={{ fontSize: `${zoomLevel}%` }}>
          <p className="text-caption">
            {subject?.name} / {chapter.name}
          </p>
          <h1 className="content-block-heading">{material.title}</h1>
          {material.blocks.map((block) => (
            <ContentBlockRenderer key={block.id} block={block} />
          ))}

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <p className="dashboard-card-title">Practice what you learned</p>
              <FileQuestion className="dashboard-card-icon" />
            </div>
            <p className="card-subtitle">Reinforce this topic with {topic.practiceQuestionCount} practice questions.</p>
            <Button
              variant="secondary"
              onClick={() => navigate(ROUTES.student.practice, { state: { topicId: topic.id, chapterId: chapter.id } })}
            >
              Practice This Topic
            </Button>
          </div>

          <div className="exam-action-bar">
            <Button variant="ghost" disabled={!prevTopic} onClick={() => prevTopic && navigate(ROUTES.student.reader(prevTopic.id))}>
              <ChevronLeft className="ui-button-icon" />
              Previous
            </Button>
            <Button onClick={handleMarkComplete}>Mark Complete {nextTopic ? '& Continue' : ''}</Button>
            <Button variant="ghost" disabled={!nextTopic} onClick={() => nextTopic && navigate(ROUTES.student.reader(nextTopic.id))}>
              Next
              <ChevronRight className="ui-button-icon" />
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
