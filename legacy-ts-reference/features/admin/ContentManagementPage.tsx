import { useMemo, useState } from 'react'
import { CheckCircle2, Eye, FileText, Plus, Send, Trash2 } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ContentBlockRenderer } from '@/components/common/ContentBlockRenderer'
import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useContentStore } from '@/stores/useContentStore'
import { useSyllabusStore } from '@/stores/useSyllabusStore'
import { formatDate } from '@/utils/format'
import { toast } from '@/utils/toast'
import type { ContentBlockType, FacultyProfile } from '@/types'

const ADDABLE_BLOCK_TYPES: { value: ContentBlockType; label: string }[] = [
  { value: 'paragraph', label: 'Paragraph' },
  { value: 'important-note', label: 'Important Note' },
  { value: 'summary', label: 'Summary' },
  { value: 'subheading', label: 'Subheading' },
]

export function ContentManagementPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const isFaculty = currentUser?.role === 'faculty'
  const facultySubjectIds = isFaculty ? (currentUser as FacultyProfile).assignedSubjectIds : null

  const courses = useAdminCatalogStore((s) => s.courses)
  const subjects = useSyllabusStore((s) => s.subjects)
  const chapters = useSyllabusStore((s) => s.chapters)
  const topics = useSyllabusStore((s) => s.topics)
  const materials = useContentStore((s) => s.materials)
  const addBlock = useContentStore((s) => s.addBlock)
  const deleteBlock = useContentStore((s) => s.deleteBlock)
  const setReviewStatus = useContentStore((s) => s.setReviewStatus)

  const visibleSubjects = facultySubjectIds ? subjects.filter((s) => facultySubjectIds.includes(s.id)) : subjects

  const [courseId, setCourseId] = useState(courses[0]?.id ?? '')
  const [subjectId, setSubjectId] = useState('')
  const [chapterId, setChapterId] = useState('')
  const [topicId, setTopicId] = useState('')
  const [blockType, setBlockType] = useState<ContentBlockType>('paragraph')
  const [blockText, setBlockText] = useState('')

  const courseSubjects = visibleSubjects.filter((s) => s.courseId === courseId)
  const subjectChapters = chapters.filter((c) => c.subjectId === subjectId)
  const chapterTopics = topics.filter((t) => t.chapterId === chapterId)

  const material = useMemo(() => materials.find((m) => m.topicId === topicId), [materials, topicId])
  const topic = topics.find((t) => t.id === topicId)

  function handleAddBlock() {
    if (!material || !blockText.trim()) return
    if (blockType === 'paragraph' || blockType === 'important-note' || blockType === 'summary') {
      addBlock(material.id, { type: blockType, text: blockText } as never)
    } else if (blockType === 'subheading') {
      addBlock(material.id, { type: 'subheading', text: blockText } as never)
    }
    setBlockText('')
    toast.success('Content block added')
  }

  return (
    <PageContainer>
      <PageHeader title="Study Content Management" description="Create and manage structured notes for each topic." />

      <div className="management-toolbar">
        <div className="form-row" data-cols="3">
          <FormField label="Course">
            <Select value={courseId} onValueChange={(v) => { setCourseId(v); setSubjectId(''); setChapterId(''); setTopicId('') }}>
              <SelectTrigger>
                <SelectValue placeholder="Select course" />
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
          <FormField label="Subject">
            <Select value={subjectId} onValueChange={(v) => { setSubjectId(v); setChapterId(''); setTopicId('') }}>
              <SelectTrigger>
                <SelectValue placeholder="Select subject" />
              </SelectTrigger>
              <SelectContent>
                {courseSubjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Chapter">
            <Select value={chapterId} onValueChange={(v) => { setChapterId(v); setTopicId('') }}>
              <SelectTrigger>
                <SelectValue placeholder="Select chapter" />
              </SelectTrigger>
              <SelectContent>
                {subjectChapters.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>
        <FormField label="Topic">
          <Select value={topicId} onValueChange={setTopicId}>
            <SelectTrigger>
              <SelectValue placeholder="Select topic" />
            </SelectTrigger>
            <SelectContent>
              {chapterTopics.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      {!material || !topic ? (
        <EmptyState icon={FileText} title="Select a topic" description="Choose a course, subject, chapter and topic to manage its study content." />
      ) : (
        <div className="dashboard-card">
          <div className="card-header">
            <div>
              <p className="card-title">{material.title}</p>
              <p className="card-subtitle">
                Version {material.version} &middot; Updated {formatDate(material.lastUpdatedAt)} &middot; {material.estimatedReadMinutes} min read
              </p>
            </div>
            <div className="ui-table-actions">
              <StatusBadge status={material.reviewStatus} />
              {isFaculty && material.reviewStatus !== 'pending' && (
                <Button variant="outline" size="sm" onClick={() => { setReviewStatus(material.id, 'pending'); toast.success('Submitted for review') }}>
                  <Send className="ui-button-icon" /> Submit for Review
                </Button>
              )}
              {!isFaculty && material.reviewStatus === 'pending' && (
                <Button variant="secondary" size="sm" onClick={() => { setReviewStatus(material.id, 'approved'); toast.success('Content approved and published') }}>
                  <CheckCircle2 className="ui-button-icon" /> Approve &amp; Publish
                </Button>
              )}
            </div>
          </div>

          <Tabs defaultValue="edit">
            <TabsList>
              <TabsTrigger value="edit">Edit Blocks</TabsTrigger>
              <TabsTrigger value="preview">
                <Eye className="ui-dropdown-item-icon" /> Preview
              </TabsTrigger>
            </TabsList>

            <TabsContent value="edit">
              <div className="form-section">
                {material.blocks.map((block) => (
                  <div className="review-diff-box" key={block.id}>
                    <div className="card-header">
                      <Badge tone="brand">{block.type.replace(/-/g, ' ')}</Badge>
                      <Button variant="ghost" size="icon" onClick={() => deleteBlock(material.id, block.id)} aria-label="Delete block">
                        <Trash2 className="ui-button-icon" />
                      </Button>
                    </div>
                    <ContentBlockRenderer block={block} />
                  </div>
                ))}

                <div className="card-header">
                  <p className="card-title">Add Content Block</p>
                </div>
                <div className="form-row" data-cols="2">
                  <FormField label="Block type">
                    <Select value={blockType} onValueChange={(v) => setBlockType(v as ContentBlockType)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ADDABLE_BLOCK_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>
                <FormField label="Content">
                  <Textarea value={blockText} onChange={(e) => setBlockText(e.target.value)} placeholder="Enter the content for this block..." />
                </FormField>
                <div className="card-footer">
                  <Button onClick={handleAddBlock} disabled={!blockText.trim()}>
                    <Plus className="ui-button-icon" /> Add Block
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="preview">
              {material.blocks.map((block) => (
                <ContentBlockRenderer key={block.id} block={block} />
              ))}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </PageContainer>
  )
}
