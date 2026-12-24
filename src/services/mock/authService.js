import { findDemoAccount, findDemoAccountByEmail } from '@/data/mock/users'

function delay(ms = 600) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function toSessionUser(account) {
  // Strip password before it ever leaves the mock service layer.
  const { password: _password, ...sessionUser } = account
  return sessionUser
}

export async function loginRequest({ email, password }) {
  await delay()
  const account = findDemoAccount(email, password)
  if (!account) {
    throw new Error('Incorrect email or password. Try one of the demo accounts below.')
  }
  return toSessionUser(account)
}

export async function signupRequest({ name, email }) {
  await delay()
  const existing = findDemoAccountByEmail(email)
  if (existing) {
    throw new Error('An account with this email already exists.')
  }
  return toSessionUser({
    id: `student-${Date.now()}`,
    role: 'STUDENT',
    name,
    email,
    batchId: 'batch-january',
    courseId: 'course-gate-civil-2026',
    studyStreak: 0,
    bestStreak: 0,
    isNewAccount: true,
  })
}

export async function forgotPasswordRequest({ email }) {
  await delay(500)
  const existing = findDemoAccountByEmail(email)
  if (!existing) {
    throw new Error('No account found for this email.')
  }
  return { sent: true }
}

export async function resetPasswordRequest({ email, newPassword: _newPassword }) {
  await delay(500)
  const existing = findDemoAccountByEmail(email)
  if (!existing) {
    throw new Error('No account found for this email.')
  }
  return { success: true }
}
