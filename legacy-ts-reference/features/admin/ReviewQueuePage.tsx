import { useMemo, useState } from 'react'
import { CheckCircle2, FileText, ShieldCheck, XCircle } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { DifficultyBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useContentStore } from '@/stores/useContentStore'
import { useQuestionBankStore } from '@/stores/useQuestionBankStore'
import { useSyllabusStore } from '@/stores/useSyllabusStore'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { formatRelativeTime } from '@/utils/format'
import { toast } from '@/utils/toast'

export function ReviewQueuePage() {
  const questions = useQuestionBankStore((s) => s.questions)
  const setApprovalStatus = useQuestionBankStore((s) => s.setApprovalStatus)
  const materials = useContentStore((s) => s.materials)
  const setReviewStatus = useContentStore((s) => s.setReviewStatus)
  const subjects = useSyllabusStore((s) => s.subjects)
  const topics = useSyllabusStore((s) => s.topics)
  const users = useUserAdminStore((s) => s.users)
  const [comments, setComments] = useState<Record<string, string>>({})

  const pendingQuestions = useMemo(() => questions.filter((q) => q.approvalStatus === 'pending'), [questions])
  const pendingMaterials = useMemo(() => materials.filter((m) => m.reviewStatus === 'pending'), [materials])

  function approveQuestion(id: string) {
    setApprovalStatus(id, 'approved')
    toast.success('Question approved')
  }
  function rejectQuestion(id: string) {
    setApprovalStatus(id, 'rejected')
    toast.success('Question rejected')
  }
  function approveMaterial(id: string) {
    setReviewStatus(id, 'approved')
    toast.success('Content approved and published')
  }
  function rejectMaterial(id: string) {
    setReviewStatus(id, 'rejected')
    toast.success('Content changes requested')
  }

  return (
    <PageContainer>
      <PageHeader title="Review Queue" description="Approve or reject pending questions and study content submitted by faculty." />

      <Tabs defaultValue="questions">
        <TabsList>
          <TabsTrigger value="questions">Pending Questions ({pendingQuestions.length})</TabsTrigger>
          <TabsTrigger value="content">Pending Content ({pendingMaterials.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="questions">
          {pendingQuestions.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No questions pending review" />
          ) : (
            <div className="form-section">
              {pendingQuestions.map((question) => {
                const subject = subjects.find((s) => s.id === question.subjectId)
                const author = users.find((u) => u.id === question.createdBy)
                return (
                  <div className="review-queue-item" key={question.id}>
                    <div className="card-header">
                      <div>
                        <p className="card-title">{question.statement}</p>
                        <p className="card-subtitle">
                          {subject?.name ?? 'General'} &middot; Submitted by {author?.name ?? 'Faculty'} &middot; {formatRelativeTime(question.createdAt)}
                        </p>
                      </div>
                      <div className="ui-table-actions">
                        <Badge tone="info">{question.type.toUpperCase()}</Badge>
                        <DifficultyBadge difficulty={question.difficulty} />
                      </div>
                    </div>
                    {question.options && (
                      <div className="review-diff-box">
                        {question.options.map((opt) => (
                          <p key={opt.id}>
                            {opt.id.toUpperCase()}. {opt.text} {question.correctOptionIds?.includes(opt.id) && <strong>(Correct)</strong>}
                          </p>
                        ))}
                      </div>
                    )}
                    <p className="card-subtitle">{question.explanation}</p>
                    <div className="card-footer">
                      <Button variant="ghost" size="sm" onClick={() => rejectQuestion(question.id)}>
                        <XCircle className="ui-button-icon" /> Reject
                      </Button>
                      <Button size="sm" onClick={() => approveQuestion(question.id)}>
                        <CheckCircle2 className="ui-button-icon" /> Approve
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="content">
          {pendingMaterials.length === 0 ? (
            <EmptyState icon={FileText} title="No content pending review" />
          ) : (
            <div className="form-section">
              {pendingMaterials.map((material) => {
                const topic = topics.find((t) => t.id === material.topicId)
                return (
                  <div className="review-queue-item" key={material.id}>
                    <div className="card-header">
                      <div>
                        <p className="card-title">{material.title}</p>
                        <p className="card-subtitle">
                          {topic?.name ?? 'Topic'} &middot; Version {material.version} &middot; Updated {formatRelativeTime(material.lastUpdatedAt)}
                        </p>
                      </div>
                      <Badge tone="warning">{material.blocks.length} blocks</Badge>
                    </div>
                    <Textarea
                      placeholder="Add reviewer comments (optional)..."
                      value={comments[material.id] ?? ''}
                      onChange={(e) => setComments((c) => ({ ...c, [material.id]: e.target.value }))}
                    />
                    <div className="card-footer">
                      <Button variant="ghost" size="sm" onClick={() => rejectMaterial(material.id)}>
                        <XCircle className="ui-button-icon" /> Request Changes
                      </Button>
                      <Button size="sm" onClick={() => approveMaterial(material.id)}>
                        <CheckCircle2 className="ui-button-icon" /> Approve &amp; Publish
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
