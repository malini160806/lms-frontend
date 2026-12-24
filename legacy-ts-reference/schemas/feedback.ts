import { z } from 'zod'

export const feedbackSchema = z.object({
  category: z.enum(['incorrect-answer', 'incorrect-solution', 'missing-content', 'technical-issue', 'general']),
  subject: z.string().min(1, 'Please select a subject'),
  message: z.string().min(10, 'Please describe the issue in at least 10 characters'),
  relatedRefId: z.string().optional(),
})
export type FeedbackFormValues = z.infer<typeof feedbackSchema>
