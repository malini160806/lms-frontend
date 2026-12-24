import { z } from 'zod'

export const personalStepSchema = z.object({
  gender: z.enum(['female', 'male', 'other'], { message: 'Select your gender' }),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  emergencyContactName: z.string().min(2, 'Enter emergency contact name'),
  emergencyContactRelationship: z.string().min(2, 'Enter relationship'),
  emergencyContactPhone: z
    .string()
    .min(10, 'Enter a valid 10-digit phone number')
    .max(10, 'Enter a valid 10-digit phone number'),
})

export const educationStepSchema = z.object({
  qualification: z.string().min(1, 'Select highest qualification'),
  degree: z.string().min(2, 'Enter your degree'),
  department: z.string().min(2, 'Enter your department'),
  college: z.string().min(2, 'Enter your college name'),
  graduationYear: z.coerce
    .number()
    .min(2015, 'Enter a valid year')
    .max(2032, 'Enter a valid year'),
  currentYearOfStudy: z.string().min(1, 'Select current year of study'),
})

export const statusStepSchema = z.object({
  status: z.enum(['student', 'working', 'fulltime', 'other'], { message: 'Select your status' }),
})
