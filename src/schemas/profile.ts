import { z } from 'zod'

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email(),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  collegeName: z.string().min(2, 'College name is required').optional(),
  degree: z.string().optional(),
  department: z.string().optional(),
  targetExam: z.string().optional(),
  targetExamYear: z.coerce.number().optional(),
})
export type ProfileFormValues = z.infer<typeof profileSchema>

export const facultyProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email(),
  mobile: z.string().optional(),
  designation: z.string().min(2, 'Designation is required'),
  bio: z.string().optional(),
})
export type FacultyProfileFormValues = z.infer<typeof facultyProfileSchema>

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>

export const notificationPreferencesSchema = z.object({
  courseAnnouncements: z.boolean(),
  newStudyMaterial: z.boolean(),
  upcomingTests: z.boolean(),
  testResults: z.boolean(),
  dailyChallengeReminders: z.boolean(),
  facultyAnnouncements: z.boolean(),
  feedbackResponses: z.boolean(),
})
export type NotificationPreferencesFormValues = z.infer<typeof notificationPreferencesSchema>
