import { z } from 'zod'

export const feedbackSchema = z.object({
  category: z.string().min(1, 'Select a category'),
  rating: z.coerce.number().min(1, 'Select a rating').max(5),
  message: z.string().min(10, 'Please share at least a few words of feedback'),
  platform: z.enum(['web', 'mobile'], { message: 'Select a platform' }),
})
