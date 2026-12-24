export const TARGET_EXAMS = ['GATE', 'TNPSC AE', 'TRB'] as const

export const DEGREES = ['B.E. Civil Engineering', 'B.Tech Civil Engineering', 'Diploma in Civil Engineering'] as const

export const EXAM_YEARS = [2026, 2027, 2028] as const

export const QUESTION_TYPES = [
  { value: 'mcq', label: 'Multiple Choice' },
  { value: 'msq', label: 'Multiple Select' },
  { value: 'numerical', label: 'Numerical Answer' },
  { value: 'assertion-reason', label: 'Assertion & Reason' },
] as const

export const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
] as const

export const FEEDBACK_CATEGORIES = [
  { value: 'incorrect-answer', label: 'Incorrect Answer' },
  { value: 'incorrect-solution', label: 'Incorrect Solution' },
  { value: 'missing-content', label: 'Missing Content' },
  { value: 'technical-issue', label: 'Technical Issue' },
  { value: 'general', label: 'General Feedback' },
] as const

export const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'admin', label: 'Admin' },
  { value: 'superadmin', label: 'Super Admin' },
] as const
