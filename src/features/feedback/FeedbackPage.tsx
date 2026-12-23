import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Flag, MessageCircle } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { FormField } from '@/components/forms/FormField'
import { FileUpload, type UploadedFilePreview } from '@/components/forms/FileUpload'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { feedbackSchema, type FeedbackFormValues } from '@/schemas/feedback'
import { FEEDBACK_CATEGORIES } from '@/constants/options'
import { subjects } from '@/data'
import { useAuthStore } from '@/stores/useAuthStore'
import { useFeedbackStore } from '@/stores/useFeedbackStore'
import { formatDate } from '@/utils/format'
import { toast } from '@/utils/toast'

export function FeedbackPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const hydrateSeed = useFeedbackStore((s) => s.hydrateSeed)
  const submitFeedback = useFeedbackStore((s) => s.submitFeedback)
  const items = useFeedbackStore((s) => s.items)
  const [files, setFiles] = useState<UploadedFilePreview[]>([])

  useEffect(() => {
    hydrateSeed()
  }, [hydrateSeed])

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { category: 'general', subject: '', message: '' },
  })

  const studentId = currentUser?.id ?? 'student-1'
  const myFeedback = items.filter((f) => f.studentId === studentId)

  async function onSubmit(values: FeedbackFormValues) {
    await new Promise((r) => setTimeout(r, 500))
    submitFeedback({
      studentId,
      studentName: currentUser?.name ?? 'Student',
      category: values.category,
      subject: values.subject,
      message: values.message,
      priority: 'medium',
      attachmentUrl: files[0]?.url,
    })
    toast.success('Feedback submitted successfully. Our team will review it shortly.')
    reset()
    setFiles([])
  }

  return (
    <PageContainer>
      <PageHeader title="Feedback & Support" description="Report issues or share suggestions to help us improve your learning experience." />

      <Tabs defaultValue="new">
        <TabsList>
          <TabsTrigger value="new">
            <Flag className="ui-dropdown-item-icon" /> Submit Feedback
          </TabsTrigger>
          <TabsTrigger value="history">
            <MessageCircle className="ui-dropdown-item-icon" /> My Feedback ({myFeedback.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="new">
          <form className="dashboard-card" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-row" data-cols="2">
              <FormField label="Category" required>
                <Select defaultValue="general" onValueChange={(v) => setValue('category', v as FeedbackFormValues['category'])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FEEDBACK_CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField label="Related Subject" required error={errors.subject?.message}>
                <Select onValueChange={(v) => setValue('subject', v, { shouldValidate: true })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Platform">Platform (General)</SelectItem>
                    {subjects.map((s) => (
                      <SelectItem key={s.id} value={s.name}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <FormField label="Describe the issue" required error={errors.message?.message}>
              <Textarea placeholder="Please provide as much detail as possible..." invalid={!!errors.message} {...register('message')} />
            </FormField>

            <FormField label="Attachment (optional)">
              <FileUpload files={files} onFilesChange={setFiles} accept="image/*,.pdf" />
            </FormField>

            <div className="card-footer">
              <span className="text-caption">Our faculty typically responds within 24-48 hours.</span>
              <Button type="submit" loading={isSubmitting}>
                Submit Feedback
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="history">
          {myFeedback.length === 0 ? (
            <EmptyState icon={MessageCircle} title="No feedback submitted yet" />
          ) : (
            <div className="form-section">
              {myFeedback.map((item) => (
                <div className="feedback-item-card" key={item.id}>
                  <div className="card-header">
                    <div>
                      <p className="card-title">{item.subject}</p>
                      <p className="card-subtitle">{formatDate(item.createdAt)}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-body">{item.message}</p>
                  {item.response && (
                    <div className="feedback-response-box">
                      <strong>Faculty Response:</strong> {item.response}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
