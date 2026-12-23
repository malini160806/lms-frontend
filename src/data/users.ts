import type { AdminProfile, FacultyProfile, StudentProfile } from '@/types'
import { batches, enrollments } from './courses'

const FIRST_NAMES = [
  'Arun', 'Divya', 'Karthik', 'Priya', 'Suresh', 'Lakshmi', 'Vignesh', 'Anitha', 'Bala', 'Deepa',
  'Elango', 'Farida', 'Gokul', 'Harini', 'Imran', 'Jaya', 'Kavin', 'Lavanya', 'Manoj', 'Nithya',
  'Osman', 'Pavithra', 'Rajesh', 'Sangeetha', 'Tamil', 'Uma', 'Vikram', 'Yazhini', 'Zubin', 'Abirami',
]
const LAST_NAMES = ['Kumar', 'Raj', 'Subramaniam', 'Narayanan', 'Pillai', 'Krishnan', 'Devi', 'Murthy']
const COLLEGES = [
  'Anna University, Chennai',
  'PSG College of Technology',
  'Coimbatore Institute of Technology',
  'Thiagarajar College of Engineering',
  'Government College of Technology, Coimbatore',
  'SSN College of Engineering',
]
const DEGREES = ['B.E. Civil Engineering', 'B.Tech Civil Engineering']

// "Today" across all seed data is 2026-12-22. Students joined roughly 2 months ago
// (over a ~2 week enrollment window), so the platform reads as having been in active
// use for about 2 months rather than freshly seeded.
function joinedDateOffset(daysAgo: number) {
  const d = new Date('2026-12-22T00:00:00Z')
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString()
}

export const students: StudentProfile[] = Array.from({ length: 30 }, (_, i) => {
  const id = `student-${i + 1}`
  const first = FIRST_NAMES[i % FIRST_NAMES.length]
  const last = LAST_NAMES[i % LAST_NAMES.length]
  const batch = batches[i % batches.length]
  const courseIds = [batch.courseId]
  batch.studentIds.push(id)
  const joinedDaysAgo = 68 - (i % 14)
  const joinedAt = joinedDateOffset(joinedDaysAgo)
  enrollments.push({
    id: `enr-${id}`,
    studentId: id,
    courseId: batch.courseId,
    batchId: batch.id,
    enrolledAt: joinedAt,
    expiresAt: '2027-10-01T00:00:00Z',
    progressPercent: 15 + ((i * 7) % 70),
    completedChapterIds: [],
    status: 'active',
  })
  return {
    id,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@ccube.edu`,
    mobile: `9${(800000000 + i * 137).toString().slice(0, 9)}`,
    role: 'student',
    avatarUrl: undefined,
    status: 'active',
    createdAt: joinedAt,
    collegeName: COLLEGES[i % COLLEGES.length],
    degree: DEGREES[i % DEGREES.length],
    department: 'Civil Engineering',
    graduationYear: 2025 + (i % 3),
    targetExam: ['GATE', 'TNPSC AE', 'TRB'][i % 3],
    targetExamYear: 2026,
    batchId: batch.id,
    courseIds,
    studyStreak: i === 0 ? 16 : 5 + ((i * 5) % 45),
    lastActiveAt: '2026-12-21T10:00:00Z',
  } satisfies StudentProfile
})

export const faculty: FacultyProfile[] = [
  {
    id: 'faculty-1',
    name: 'Dr. Ramesh Chandran',
    email: 'ramesh.chandran@ccube.edu',
    role: 'faculty',
    status: 'active',
    createdAt: '2025-11-01T00:00:00Z',
    designation: 'Senior Faculty - Structural Engineering',
    specialization: ['Strength of Materials', 'Structural Analysis', 'Steel Structures'],
    assignedCourseIds: ['course-1', 'course-3'],
    assignedBatchIds: ['batch-1', 'batch-4'],
    assignedSubjectIds: ['subj-1', 'subj-3', 'subj-10'],
    bio: '18+ years teaching experience in structural engineering for GATE and TRB aspirants.',
  },
  {
    id: 'faculty-2',
    name: 'Prof. Meenakshi Iyer',
    email: 'meenakshi.iyer@ccube.edu',
    role: 'faculty',
    status: 'active',
    createdAt: '2025-11-05T00:00:00Z',
    designation: 'Faculty - Geotechnical and Water Resources',
    specialization: ['Geotechnical Engineering', 'Fluid Mechanics', 'Environmental Engineering'],
    assignedCourseIds: ['course-1', 'course-2'],
    assignedBatchIds: ['batch-1', 'batch-3'],
    assignedSubjectIds: ['subj-2', 'subj-5', 'subj-6'],
    bio: 'Specialist in geotechnical engineering with research focus on soil mechanics.',
  },
  {
    id: 'faculty-3',
    name: 'Mr. Ashwin Prakash',
    email: 'ashwin.prakash@ccube.edu',
    role: 'faculty',
    status: 'active',
    createdAt: '2025-11-10T00:00:00Z',
    designation: 'Faculty - RCC and Concrete Technology',
    specialization: ['Reinforced Cement Concrete', 'Building Materials and Construction'],
    assignedCourseIds: ['course-1', 'course-4'],
    assignedBatchIds: ['batch-2', 'batch-5'],
    assignedSubjectIds: ['subj-9', 'subj-4'],
    bio: 'Expert in RCC design with experience training 5000+ GATE aspirants.',
  },
  {
    id: 'faculty-4',
    name: 'Ms. Revathi Balan',
    email: 'revathi.balan@ccube.edu',
    role: 'faculty',
    status: 'active',
    createdAt: '2025-11-15T00:00:00Z',
    designation: 'Faculty - Transportation and Surveying',
    specialization: ['Transportation Engineering', 'Surveying'],
    assignedCourseIds: ['course-2'],
    assignedBatchIds: ['batch-3'],
    assignedSubjectIds: ['subj-7', 'subj-8'],
    bio: 'Dedicated faculty for TNPSC AE aspirants with focus on applied transportation engineering.',
  },
  {
    id: 'faculty-5',
    name: 'Dr. Senthil Nathan',
    email: 'senthil.nathan@ccube.edu',
    role: 'faculty',
    status: 'active',
    createdAt: '2025-11-20T00:00:00Z',
    designation: 'Faculty - Engineering Mathematics',
    specialization: ['Engineering Mathematics'],
    assignedCourseIds: ['course-3'],
    assignedBatchIds: ['batch-4'],
    assignedSubjectIds: ['subj-11'],
    bio: 'PhD in Applied Mathematics, focuses on building strong fundamentals for competitive exams.',
  },
]

export const admins: AdminProfile[] = [
  {
    id: 'admin-1',
    name: 'Super Admin',
    email: 'admin@ccube.edu',
    role: 'superadmin',
    status: 'active',
    createdAt: '2025-10-01T00:00:00Z',
    designation: 'Platform Super Administrator',
  },
  {
    id: 'admin-2',
    name: 'Academic Operations Admin',
    email: 'ops.admin@ccube.edu',
    role: 'admin',
    status: 'active',
    createdAt: '2025-10-15T00:00:00Z',
    designation: 'Academic Operations Manager',
  },
]

export function getStudentById(id: string) {
  return students.find((s) => s.id === id)
}
export function getFacultyById(id: string) {
  return faculty.find((f) => f.id === id)
}
export function getAnyUserById(id: string) {
  return (
    students.find((s) => s.id === id) ??
    faculty.find((f) => f.id === id) ??
    admins.find((a) => a.id === id)
  )
}
