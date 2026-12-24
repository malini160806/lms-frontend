import { subjects } from './subjects'

export const courses = [
  {
    id: 'course-gate-civil-2026',
    name: 'GATE Civil Engineering 2026',
    exam: 'GATE',
    subjectIds: subjects.map((s) => s.id),
  },
  {
    id: 'course-ssc-je-civil-2026',
    name: 'SSC JE Civil 2026',
    exam: 'SSC JE',
    subjectIds: subjects.map((s) => s.id),
  },
]

export const batches = [
  {
    id: 'batch-january',
    name: 'January Batch',
    courseId: 'course-gate-civil-2026',
    startDate: '2026-01-05',
    endDate: '2026-04-05',
    status: 'live',
    studentCount: 184,
  },
  {
    id: 'batch-april',
    name: 'April Batch',
    courseId: 'course-ssc-je-civil-2026',
    startDate: '2026-04-01',
    endDate: '2026-06-30',
    status: 'upcoming',
    studentCount: 96,
  },
]

export function getCourseById(id) {
  return courses.find((c) => c.id === id)
}

export function getBatchById(id) {
  return batches.find((b) => b.id === id)
}
