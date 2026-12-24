// Admin-panel-only mock data: metrics, user directory, and anything not
// already covered by the student-facing mock data modules.
export const adminMetrics = [
  { id: 'active-students', label: 'Active students', value: '1,482', tone: 'info' },
  { id: 'enrolments', label: 'Enrolments this month', value: '214', tone: 'success' },
  { id: 'pending-review', label: 'Questions pending review', value: '38', tone: 'warning' },
  { id: 'tests-published', label: 'Tests published', value: '27', tone: 'info' },
  { id: 'daily-challenge', label: 'Daily challenge', value: 'Live · 412 attempts', tone: 'success' },
  { id: 'feedback-open', label: 'Feedback open', value: '11', tone: 'danger' },
]

export const batchesTable = [
  { id: 'batch-january', name: 'January Batch', course: 'GATE Civil 2026', students: 184, dates: '05 Jan - 05 Apr 2026', status: 'Live' },
  { id: 'batch-april', name: 'April Batch', course: 'SSC JE Civil 2026', students: 96, dates: '01 Apr - 30 Jun 2026', status: 'Upcoming' },
]

export const adminUsers = [
  { id: 'u-1', name: 'Aarav Mehta', email: 'aarav.mehta@c3one.edu', role: 'STUDENT', status: 'Active', batch: 'January Batch' },
  { id: 'u-2', name: 'Neha Iyer', email: 'neha.iyer@c3one.edu', role: 'EMPLOYEE', status: 'Active', batch: '—' },
  { id: 'u-3', name: 'Vikram Rao', email: 'vikram.rao@c3one.edu', role: 'ADMIN', status: 'Active', batch: '—' },
  { id: 'u-4', name: 'Arjun Kumar', email: 'arjun.kumar2@c3one.edu', role: 'STUDENT', status: 'Active', batch: 'January Batch' },
  { id: 'u-5', name: 'Diya Raj', email: 'diya.raj3@c3one.edu', role: 'STUDENT', status: 'Inactive', batch: 'January Batch' },
  { id: 'u-6', name: 'Karthik Subramaniam', email: 'karthik.subramaniam4@c3one.edu', role: 'STUDENT', status: 'Active', batch: 'January Batch' },
  { id: 'u-7', name: 'Priya Narayanan', email: 'priya.narayanan5@c3one.edu', role: 'STUDENT', status: 'Active', batch: 'April Batch' },
]

export const permissionModules = ['Syllabus', 'Content', 'Questions', 'Tests', 'Daily Challenge', 'Chat']
export const permissionActions = ['View', 'Create', 'Edit', 'Delete', 'Review', 'Publish']

export const adminCourses = [
  {
    id: 'course-gate-civil-2026',
    name: 'GATE Civil Engineering 2026',
    slug: 'gate-civil-2026',
    description: 'Full syllabus coverage for GATE Civil Engineering with topic-wise practice and mock tests.',
    status: 'Published',
    amountPerPerson: 12999,
    subjectIds: ['sub-som', 'sub-sa', 'sub-fm', 'sub-sur', 'sub-geo', 'sub-rcc', 'sub-te'],
  },
  {
    id: 'course-ssc-je-civil-2026',
    name: 'SSC JE Civil 2026',
    slug: 'ssc-je-civil-2026',
    description: 'SSC JE-focused preparation track covering core civil engineering subjects.',
    status: 'Published',
    amountPerPerson: 8999,
    subjectIds: ['sub-som', 'sub-sa', 'sub-fm', 'sub-sur', 'sub-geo'],
  },
]

export const auditLogs = [
  { id: 'log-1', actor: 'Vikram Rao', action: 'Published Test', target: 'GATE Civil Mock Test #5', date: '2026-12-23 17:40' },
  { id: 'log-2', actor: 'Neha Iyer', action: 'Verified Question', target: 'q-som-1', date: '2026-12-23 15:12' },
  { id: 'log-3', actor: 'Vikram Rao', action: 'Deactivated User', target: 'Diya Raj', date: '2026-12-22 11:05' },
  { id: 'log-4', actor: 'Neha Iyer', action: 'Edited Content Block', target: 'Cantilever Beam notes', date: '2026-12-21 09:30' },
]
