import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BookOpen, CheckCircle2, FileQuestion, Lock, PlayCircle, Video } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { EmptyState } from '@/components/common/EmptyState'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { courses, getChaptersBySubject, getSubjectsByCourse, getTopicsByChapter } from '@/data'
import { tests } from '@/data/tests'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCourseStore } from '@/stores/useCourseStore'
import { ROUTES } from '@/constants/routes'

export function SyllabusPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.currentUser)
  const isTopicComplete = useCourseStore((s) => s.isTopicComplete)
  const isChapterComplete = useCourseStore((s) => s.isChapterComplete)
  const getSubjectProgress = useCourseStore((s) => s.getSubjectProgress)
  const [search, setSearch] = useState('')

  const studentId = currentUser?.id ?? 'student-1'
  const course = courses.find((c) => c.id === courseId)
  const subjects = useMemo(() => (course ? getSubjectsByCourse(course.id) : []), [course])

  const filteredSubjects = subjects.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))

  if (!course) {
    return (
      <PageContainer>
        <EmptyState icon={BookOpen} title="Course not found" />
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader title={`${course.title} - Syllabus`} description="Navigate subjects, chapters and topics to continue learning." />
      <SearchInput value={search} onChange={setSearch} placeholder="Search syllabus..." />

      {filteredSubjects.length === 0 ? (
        <EmptyState title="No subjects found" description="Try a different search term." />
      ) : (
        <div className="syllabus-tree">
          {filteredSubjects.map((subject) => {
            const chapters = getChaptersBySubject(subject.id)
            const subjectProgress = getSubjectProgress(studentId, subject.id)
            return (
              <div className="syllabus-subject-item" key={subject.id}>
                <Accordion type="single" collapsible defaultValue={chapters.length > 0 ? undefined : subject.id}>
                  <AccordionItem value={subject.id}>
                    <AccordionTrigger className="syllabus-subject-header">
                      <span className="syllabus-subject-title-row">
                        <span className="syllabus-subject-icon-wrap">
                          <BookOpen className="ui-button-icon" />
                        </span>
                        <span>
                          <p className="card-title">{subject.name}</p>
                          <p className="card-subtitle">
                            {chapters.length} chapters &middot; {subjectProgress}% complete
                          </p>
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="syllabus-chapter-list">
                        {chapters.map((chapter) => {
                          const topics = getTopicsByChapter(chapter.id)
                          const chapterTest = tests.find((t) => t.chapterId === chapter.id)
                          const chapterComplete = isChapterComplete(studentId, chapter.id)
                          return (
                            <Accordion type="single" collapsible key={chapter.id}>
                              <AccordionItem value={chapter.id} className="syllabus-chapter-item">
                                <AccordionTrigger className="syllabus-chapter-header">
                                  <span className="syllabus-topic-meta">
                                    {chapterComplete && <CheckCircle2 className="syllabus-topic-icon" />}
                                    {chapter.name}
                                  </span>
                                  <span className="card-subtitle">{topics.length} topics</span>
                                </AccordionTrigger>
                                <AccordionContent>
                                  <div className="syllabus-topic-list">
                                    {topics.map((topic) => {
                                      const complete = isTopicComplete(studentId, topic.id)
                                      return (
                                        <button
                                          key={topic.id}
                                          className="syllabus-topic-link"
                                          data-locked={topic.isLocked ? 'true' : undefined}
                                          data-complete={complete ? 'true' : undefined}
                                          disabled={topic.isLocked}
                                          onClick={() => navigate(ROUTES.student.reader(topic.id))}
                                        >
                                          <span className="syllabus-topic-meta">
                                            {topic.isLocked ? (
                                              <Lock className="syllabus-topic-icon" />
                                            ) : complete ? (
                                              <CheckCircle2 className="syllabus-topic-icon" />
                                            ) : (
                                              <PlayCircle className="syllabus-topic-icon" />
                                            )}
                                            {topic.name}
                                          </span>
                                          <span className="syllabus-topic-meta">
                                            {topic.hasVideo && <Video className="syllabus-topic-icon" />}
                                            <FileQuestion className="syllabus-topic-icon" />
                                            {topic.practiceQuestionCount}
                                          </span>
                                        </button>
                                      )
                                    })}
                                    {chapterTest && (
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => navigate(ROUTES.student.testInstructions(chapterTest.id))}
                                      >
                                        Take Chapter Test
                                      </Button>
                                    )}
                                  </div>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          )
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}
