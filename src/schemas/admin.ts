import { z } from 'zod'

export const courseSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  examCategory: z.string().min(1, 'Select an examination category'),
  validityDays: z.coerce.number().min(1, 'Validity must be at least 1 day'),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  facultyIds: z.array(z.string()).default([]),
})
export type CourseFormValues = z.infer<typeof courseSchema>

export const batchSchema = z
  .object({
    name: z.string().min(3, 'Batch name must be at least 3 characters'),
    courseId: z.string().min(1, 'Select a course'),
    facultyIds: z.array(z.string()).default([]),
    capacity: z.coerce.number().min(1, 'Capacity must be at least 1'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
  })
  .refine((data) => new Date(data.endDate) > new Date(data.startDate), {
    message: 'End date must be after start date',
    path: ['endDate'],
  })
export type BatchFormValues = z.infer<typeof batchSchema>

export const questionSchema = z.object({
  courseId: z.string().min(1, 'Select a course'),
  subjectId: z.string().min(1, 'Select a subject'),
  chapterId: z.string().min(1, 'Select a chapter'),
  topicId: z.string().min(1, 'Select a topic'),
  type: z.enum(['mcq', 'msq', 'numerical', 'assertion-reason']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  statement: z.string().min(10, 'Question statement is required'),
  explanation: z.string().min(10, 'Explanation is required'),
  marks: z.coerce.number().min(0.5),
  negativeMarks: z.coerce.number().min(0),
  // Individual option rows may legitimately be left blank (a question can use 2, 3
  // or 4 options) - only the overall "at least 2 filled options, one marked correct"
  // rule is enforced, not per-row text. Validating every row as required made the
  // form impossible to submit whenever a trailing option was left empty, with no
  // visible error pointing at why.
  options: z
    .array(z.object({ id: z.string(), text: z.string() }))
    .optional()
    .refine((opts) => !opts || opts.filter((o) => o.text.trim().length > 0).length >= 2, {
      message: 'Provide text for at least two answer options',
    }),
  correctOptionIds: z.array(z.string()).optional(),
  numericalMin: z.coerce.number().optional(),
  numericalMax: z.coerce.number().optional(),
  numericalUnit: z.string().optional(),
  assertionText: z.string().optional(),
  reasonText: z.string().optional(),
}).refine(
  (data) =>
    data.type !== 'mcq' && data.type !== 'msq' && data.type !== 'assertion-reason'
      ? true
      : (data.correctOptionIds?.length ?? 0) > 0,
  { message: 'Select at least one correct option', path: ['correctOptionIds'] },
)
export type QuestionFormValues = z.infer<typeof questionSchema>

export const testBuilderSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(5, 'Description is required'),
  type: z.enum(['full-length', 'subject', 'chapter', 'previous-year']),
  courseId: z.string().min(1, 'Select a course'),
  batchIds: z.array(z.string()).min(1, 'Select at least one batch'),
  durationMinutes: z.coerce.number().min(5, 'Duration must be at least 5 minutes'),
  positiveMarksDefault: z.coerce.number().min(0.5),
  negativeMarksDefault: z.coerce.number().min(0),
  attemptLimit: z.coerce.number().min(1),
  startAt: z.string().min(1, 'Start date is required'),
  endAt: z.string().min(1, 'End date is required'),
  questionIds: z.array(z.string()).min(1, 'Select at least one question'),
})
export type TestBuilderFormValues = z.infer<typeof testBuilderSchema>

export const subjectSchema = z.object({
  courseId: z.string().min(1, 'Select a course'),
  name: z.string().min(2, 'Subject name is required'),
  description: z.string().min(5, 'Description is required'),
})
export type SubjectFormValues = z.infer<typeof subjectSchema>

export const chapterSchema = z.object({
  subjectId: z.string().min(1, 'Select a subject'),
  name: z.string().min(2, 'Chapter name is required'),
  description: z.string().min(5, 'Description is required'),
  estimatedMinutes: z.coerce.number().min(5, 'Estimated time must be at least 5 minutes'),
})
export type ChapterFormValues = z.infer<typeof chapterSchema>

export const topicSchema = z.object({
  chapterId: z.string().min(1, 'Select a chapter'),
  name: z.string().min(2, 'Topic name is required'),
  hasNotes: z.boolean(),
  hasVideo: z.boolean(),
  practiceQuestionCount: z.coerce.number().min(0),
})
export type TopicFormValues = z.infer<typeof topicSchema>

export const challengeSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  date: z.string().min(1, 'Date is required'),
  durationMinutes: z.coerce.number().min(1, 'Duration must be at least 1 minute'),
  courseIds: z.array(z.string()).min(1, 'Select at least one course'),
  batchIds: z.array(z.string()).default([]),
  questionIds: z.array(z.string()).min(1, 'Select at least one question'),
})
export type ChallengeFormValues = z.infer<typeof challengeSchema>

export const userFormSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  role: z.enum(['student', 'faculty', 'admin', 'superadmin']),
  status: z.enum(['active', 'inactive', 'archived']),
})
export type UserFormValues = z.infer<typeof userFormSchema>
