import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { BookOpen, Eye, EyeOff, Lock, Pencil, Plus, Trash2, Unlock } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog'
import { FormField } from '@/components/forms/FormField'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { chapterSchema, subjectSchema, topicSchema, type ChapterFormValues, type SubjectFormValues, type TopicFormValues } from '@/schemas/admin'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useSyllabusStore } from '@/stores/useSyllabusStore'
import { toast } from '@/utils/toast'
import type { Chapter, Subject, Topic } from '@/types'

type DeleteTarget = { kind: 'subject' | 'chapter' | 'topic'; id: string; label: string }

export function SyllabusManagementPage() {
  const courses = useAdminCatalogStore((s) => s.courses)
  const subjects = useSyllabusStore((s) => s.subjects)
  const chapters = useSyllabusStore((s) => s.chapters)
  const topics = useSyllabusStore((s) => s.topics)
  const createSubject = useSyllabusStore((s) => s.createSubject)
  const updateSubject = useSyllabusStore((s) => s.updateSubject)
  const deleteSubject = useSyllabusStore((s) => s.deleteSubject)
  const toggleSubjectPublish = useSyllabusStore((s) => s.toggleSubjectPublish)
  const createChapter = useSyllabusStore((s) => s.createChapter)
  const updateChapter = useSyllabusStore((s) => s.updateChapter)
  const deleteChapter = useSyllabusStore((s) => s.deleteChapter)
  const toggleChapterPublish = useSyllabusStore((s) => s.toggleChapterPublish)
  const createTopic = useSyllabusStore((s) => s.createTopic)
  const updateTopic = useSyllabusStore((s) => s.updateTopic)
  const deleteTopic = useSyllabusStore((s) => s.deleteTopic)
  const toggleTopicPublish = useSyllabusStore((s) => s.toggleTopicPublish)
  const toggleTopicLock = useSyllabusStore((s) => s.toggleTopicLock)

  const [courseId, setCourseId] = useState(courses[0]?.id ?? '')
  const [subjectDialog, setSubjectDialog] = useState<{ editing: Subject | null } | null>(null)
  const [chapterDialog, setChapterDialog] = useState<{ subjectId: string; editing: Chapter | null } | null>(null)
  const [topicDialog, setTopicDialog] = useState<{ chapterId: string; editing: Topic | null } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

  const courseSubjects = useMemo(
    () => subjects.filter((s) => s.courseId === courseId).sort((a, b) => a.order - b.order),
    [subjects, courseId],
  )

  const subjectForm = useForm({ resolver: zodResolver(subjectSchema), defaultValues: { courseId, name: '', description: '' } })
  const chapterForm = useForm({ resolver: zodResolver(chapterSchema), defaultValues: { subjectId: '', name: '', description: '', estimatedMinutes: 60 } })
  const topicForm = useForm({
    resolver: zodResolver(topicSchema),
    defaultValues: { chapterId: '', name: '', hasNotes: true, hasVideo: false, practiceQuestionCount: 5 },
  })

  function openSubjectDialog(editing: Subject | null) {
    subjectForm.reset(editing ? { courseId: editing.courseId, name: editing.name, description: editing.description } : { courseId, name: '', description: '' })
    setSubjectDialog({ editing })
  }

  function openChapterDialog(subjectId: string, editing: Chapter | null) {
    chapterForm.reset(
      editing
        ? { subjectId: editing.subjectId, name: editing.name, description: editing.description, estimatedMinutes: editing.estimatedMinutes }
        : { subjectId, name: '', description: '', estimatedMinutes: 60 },
    )
    setChapterDialog({ subjectId, editing })
  }

  function openTopicDialog(chapterId: string, editing: Topic | null) {
    topicForm.reset(
      editing
        ? { chapterId: editing.chapterId, name: editing.name, hasNotes: editing.hasNotes, hasVideo: editing.hasVideo, practiceQuestionCount: editing.practiceQuestionCount }
        : { chapterId, name: '', hasNotes: true, hasVideo: false, practiceQuestionCount: 5 },
    )
    setTopicDialog({ chapterId, editing })
  }

  async function onSubjectSubmit(values: SubjectFormValues) {
    if (subjectDialog?.editing) {
      updateSubject(subjectDialog.editing.id, values)
      toast.success('Subject updated')
    } else {
      createSubject({ ...values, order: courseSubjects.length + 1 })
      toast.success('Subject added')
    }
    setSubjectDialog(null)
  }

  async function onChapterSubmit(values: ChapterFormValues) {
    if (chapterDialog?.editing) {
      updateChapter(chapterDialog.editing.id, values)
      toast.success('Chapter updated')
    } else {
      const siblingCount = chapters.filter((c) => c.subjectId === values.subjectId).length
      createChapter({ ...values, order: siblingCount + 1 })
      toast.success('Chapter added')
    }
    setChapterDialog(null)
  }

  async function onTopicSubmit(values: TopicFormValues) {
    if (topicDialog?.editing) {
      updateTopic(topicDialog.editing.id, values)
      toast.success('Topic updated')
    } else {
      const siblingCount = topics.filter((t) => t.chapterId === values.chapterId).length
      createTopic({ ...values, order: siblingCount + 1 })
      toast.success('Topic added')
    }
    setTopicDialog(null)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    if (deleteTarget.kind === 'subject') deleteSubject(deleteTarget.id)
    if (deleteTarget.kind === 'chapter') deleteChapter(deleteTarget.id)
    if (deleteTarget.kind === 'topic') deleteTopic(deleteTarget.id)
    toast.success(`${deleteTarget.label} deleted`)
    setDeleteTarget(null)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Syllabus Management"
        description="Organize subjects, chapters and topics for each course."
        actions={
          <Button onClick={() => openSubjectDialog(null)}>
            <Plus className="ui-button-icon" /> Add Subject
          </Button>
        }
      />

      <FormField label="Course">
        <Select value={courseId} onValueChange={setCourseId}>
          <SelectTrigger>
            <SelectValue placeholder="Select a course" />
          </SelectTrigger>
          <SelectContent>
            {courses.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      {courseSubjects.length === 0 ? (
        <EmptyState icon={BookOpen} title="No subjects yet" description="Add a subject to start building the syllabus." />
      ) : (
        <div className="syllabus-tree">
          {courseSubjects.map((subject) => {
            const subjectChapters = chapters.filter((c) => c.subjectId === subject.id).sort((a, b) => a.order - b.order)
            return (
              <div className="syllabus-subject-item" key={subject.id}>
                <Accordion type="single" collapsible>
                  <AccordionItem value={subject.id}>
                    <div className="syllabus-admin-row">
                      <AccordionTrigger className="syllabus-subject-header syllabus-admin-trigger">
                        <span className="syllabus-subject-title-row">
                          <span className="syllabus-subject-icon-wrap">
                            <BookOpen className="ui-button-icon" />
                          </span>
                          <span>
                            <p className="card-title">{subject.name}</p>
                            <p className="card-subtitle">{subjectChapters.length} chapters</p>
                          </span>
                        </span>
                      </AccordionTrigger>
                      <span className="syllabus-admin-actions">
                        <StatusBadge status={subject.status} />
                        <Button variant="ghost" size="icon" onClick={() => toggleSubjectPublish(subject.id)} aria-label="Toggle publish">
                          {subject.status === 'published' ? <EyeOff className="ui-button-icon" /> : <Eye className="ui-button-icon" />}
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openSubjectDialog(subject)} aria-label="Edit subject">
                          <Pencil className="ui-button-icon" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget({ kind: 'subject', id: subject.id, label: subject.name })}
                          aria-label="Delete subject"
                        >
                          <Trash2 className="ui-button-icon" />
                        </Button>
                      </span>
                    </div>
                    <AccordionContent>
                      <div className="syllabus-chapter-list">
                        {subjectChapters.map((chapter) => {
                          const chapterTopics = topics.filter((t) => t.chapterId === chapter.id).sort((a, b) => a.order - b.order)
                          return (
                            <Accordion type="single" collapsible key={chapter.id}>
                              <AccordionItem value={chapter.id} className="syllabus-chapter-item">
                                <div className="syllabus-admin-row">
                                  <AccordionTrigger className="syllabus-chapter-header syllabus-admin-trigger">
                                    <span className="syllabus-topic-meta">{chapter.name}</span>
                                  </AccordionTrigger>
                                  <span className="syllabus-admin-actions">
                                    <StatusBadge status={chapter.status} />
                                    <Button variant="ghost" size="icon" onClick={() => toggleChapterPublish(chapter.id)} aria-label="Toggle publish">
                                      {chapter.status === 'published' ? <EyeOff className="ui-button-icon" /> : <Eye className="ui-button-icon" />}
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => openChapterDialog(subject.id, chapter)} aria-label="Edit chapter">
                                      <Pencil className="ui-button-icon" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => setDeleteTarget({ kind: 'chapter', id: chapter.id, label: chapter.name })}
                                      aria-label="Delete chapter"
                                    >
                                      <Trash2 className="ui-button-icon" />
                                    </Button>
                                  </span>
                                </div>
                                <AccordionContent>
                                  <div className="syllabus-topic-list">
                                    {chapterTopics.map((topic) => (
                                      <div className="syllabus-topic-link" key={topic.id}>
                                        <span className="syllabus-topic-meta">
                                          {topic.isLocked ? <Lock className="syllabus-topic-icon" /> : null}
                                          {topic.name}
                                        </span>
                                        <span className="ui-table-actions">
                                          <StatusBadge status={topic.status} />
                                          <Button variant="ghost" size="icon" onClick={() => toggleTopicLock(topic.id)} aria-label="Toggle lock">
                                            {topic.isLocked ? <Unlock className="ui-button-icon" /> : <Lock className="ui-button-icon" />}
                                          </Button>
                                          <Button variant="ghost" size="icon" onClick={() => toggleTopicPublish(topic.id)} aria-label="Toggle publish">
                                            {topic.status === 'published' ? <EyeOff className="ui-button-icon" /> : <Eye className="ui-button-icon" />}
                                          </Button>
                                          <Button variant="ghost" size="icon" onClick={() => openTopicDialog(chapter.id, topic)} aria-label="Edit topic">
                                            <Pencil className="ui-button-icon" />
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setDeleteTarget({ kind: 'topic', id: topic.id, label: topic.name })}
                                            aria-label="Delete topic"
                                          >
                                            <Trash2 className="ui-button-icon" />
                                          </Button>
                                        </span>
                                      </div>
                                    ))}
                                    <Button variant="outline" size="sm" onClick={() => openTopicDialog(chapter.id, null)}>
                                      <Plus className="ui-button-icon" /> Add Topic
                                    </Button>
                                  </div>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          )
                        })}
                        <Button variant="outline" size="sm" onClick={() => openChapterDialog(subject.id, null)}>
                          <Plus className="ui-button-icon" /> Add Chapter
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            )
          })}
        </div>
      )}

      <Dialog open={!!subjectDialog} onOpenChange={(open) => !open && setSubjectDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{subjectDialog?.editing ? 'Edit Subject' : 'Add Subject'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={subjectForm.handleSubmit(onSubjectSubmit)} noValidate>
            <DialogBody>
              <div className="form-section">
                <FormField label="Subject name" required error={subjectForm.formState.errors.name?.message}>
                  <Input invalid={!!subjectForm.formState.errors.name} {...subjectForm.register('name')} />
                </FormField>
                <FormField label="Description" required error={subjectForm.formState.errors.description?.message}>
                  <Textarea invalid={!!subjectForm.formState.errors.description} {...subjectForm.register('description')} />
                </FormField>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSubjectDialog(null)}>
                Cancel
              </Button>
              <Button type="submit">{subjectDialog?.editing ? 'Save Changes' : 'Add Subject'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!chapterDialog} onOpenChange={(open) => !open && setChapterDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{chapterDialog?.editing ? 'Edit Chapter' : 'Add Chapter'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={chapterForm.handleSubmit(onChapterSubmit)} noValidate>
            <DialogBody>
              <div className="form-section">
                <FormField label="Chapter name" required error={chapterForm.formState.errors.name?.message}>
                  <Input invalid={!!chapterForm.formState.errors.name} {...chapterForm.register('name')} />
                </FormField>
                <FormField label="Description" required error={chapterForm.formState.errors.description?.message}>
                  <Textarea invalid={!!chapterForm.formState.errors.description} {...chapterForm.register('description')} />
                </FormField>
                <FormField label="Estimated time (minutes)" required error={chapterForm.formState.errors.estimatedMinutes?.message}>
                  <Input type="number" invalid={!!chapterForm.formState.errors.estimatedMinutes} {...chapterForm.register('estimatedMinutes')} />
                </FormField>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setChapterDialog(null)}>
                Cancel
              </Button>
              <Button type="submit">{chapterDialog?.editing ? 'Save Changes' : 'Add Chapter'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!topicDialog} onOpenChange={(open) => !open && setTopicDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{topicDialog?.editing ? 'Edit Topic' : 'Add Topic'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={topicForm.handleSubmit(onTopicSubmit)} noValidate>
            <DialogBody>
              <div className="form-section">
                <FormField label="Topic name" required error={topicForm.formState.errors.name?.message}>
                  <Input invalid={!!topicForm.formState.errors.name} {...topicForm.register('name')} />
                </FormField>
                <FormField label="Practice questions" required error={topicForm.formState.errors.practiceQuestionCount?.message}>
                  <Input type="number" invalid={!!topicForm.formState.errors.practiceQuestionCount} {...topicForm.register('practiceQuestionCount')} />
                </FormField>
                <div className="form-row" data-cols="2">
                  <label className="checkbox-row">
                    <Switch checked={topicForm.watch('hasNotes')} onCheckedChange={(v) => topicForm.setValue('hasNotes', v)} />
                    <span className="text-body">Has study notes</span>
                  </label>
                  <label className="checkbox-row">
                    <Switch checked={topicForm.watch('hasVideo')} onCheckedChange={(v) => topicForm.setValue('hasVideo', v)} />
                    <span className="text-body">Has video lecture</span>
                  </label>
                </div>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setTopicDialog(null)}>
                Cancel
              </Button>
              <Button type="submit">{topicDialog?.editing ? 'Save Changes' : 'Add Topic'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.kind}`}
        description={`Are you sure you want to delete "${deleteTarget?.label}"? This will also remove nested content.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}
