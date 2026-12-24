import { ROLES } from '@/constants/roles'

const FIRST_NAMES = [
  'Arjun', 'Diya', 'Karthik', 'Priya', 'Suresh', 'Lakshmi', 'Vignesh', 'Anitha', 'Bala', 'Deepa',
  'Elango', 'Farida', 'Gokul', 'Harini', 'Imran', 'Jaya', 'Kavin', 'Lavanya', 'Manoj', 'Nithya',
]
const LAST_NAMES = ['Kumar', 'Raj', 'Subramaniam', 'Narayanan', 'Pillai', 'Krishnan', 'Devi', 'Murthy']

// Demo accounts shown directly on the login screen.
export const demoAccounts = [
  {
    id: 'student-aarav',
    role: ROLES.STUDENT,
    name: 'Aarav Mehta',
    email: 'aarav.mehta@c3one.edu',
    password: 'Student@123',
    batchId: 'batch-january',
    courseId: 'course-gate-civil-2026',
    studyStreak: 12,
    bestStreak: 19,
  },
  {
    id: 'employee-neha',
    role: ROLES.EMPLOYEE,
    name: 'Neha Iyer',
    email: 'neha.iyer@c3one.edu',
    password: 'Employee@123',
    designation: 'Content & Review Associate',
  },
  {
    id: 'admin-vikram',
    role: ROLES.ADMIN,
    name: 'Vikram Rao',
    email: 'vikram.rao@c3one.edu',
    password: 'Admin@123',
    designation: 'Platform Administrator',
  },
]

// Wider student roster used for leaderboards, batch rosters and chat members.
export const students = Array.from({ length: 141 }, (_, i) => {
  const first = FIRST_NAMES[i % FIRST_NAMES.length]
  const last = LAST_NAMES[i % LAST_NAMES.length]
  return {
    id: `student-${i + 2}`,
    role: ROLES.STUDENT,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 2}@c3one.edu`,
    batchId: 'batch-january',
    courseId: 'course-gate-civil-2026',
    accuracy: 55 + ((i * 7) % 40),
    score: 400 - i * 2,
  }
}).concat(
  Array.from({ length: 95 }, (_, i) => {
    const first = FIRST_NAMES[(i + 5) % FIRST_NAMES.length]
    const last = LAST_NAMES[(i + 3) % LAST_NAMES.length]
    return {
      id: `student-sscje-${i + 1}`,
      role: ROLES.STUDENT,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}.sscje@c3one.edu`,
      batchId: 'batch-april',
      courseId: 'course-ssc-je-civil-2026',
      accuracy: 50 + ((i * 5) % 40),
      score: 350 - i,
    }
  }),
)

export function findDemoAccount(email, password) {
  return demoAccounts.find(
    (a) => a.email.toLowerCase() === email.toLowerCase().trim() && a.password === password,
  )
}

export function findDemoAccountByEmail(email) {
  return demoAccounts.find((a) => a.email.toLowerCase() === email.toLowerCase().trim())
}
