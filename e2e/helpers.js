export const CREDS = {
  student: { email: 'aarav.mehta@c3one.edu', password: 'Student@123' },
  admin: { email: 'vikram.rao@c3one.edu', password: 'Admin@123' },
}

export async function loginAsAdmin(page) {
  await page.goto('/login')
  await page.locator('input[type="email"]:visible').first().fill(CREDS.admin.email)
  await page.locator('input[type="password"]:visible').first().fill(CREDS.admin.password)
  await page.locator('button[type="submit"]:visible').first().click()
  await page.waitForURL(/\/admin\/dashboard$/)
}

// The seed student account has no profileCompletedAt, so a bare login always
// redirects to /onboarding by design - patch the persisted auth store after
// login (same approach as scripts/visual-audit.mjs) so tests that need the
// regular student app shell don't have to drive the 3-step wizard every time.
export async function loginAsStudent(page) {
  await page.goto('/login')
  await page.locator('input[type="email"]:visible').first().fill(CREDS.student.email)
  await page.locator('input[type="password"]:visible').first().fill(CREDS.student.password)
  await page.locator('button[type="submit"]:visible').first().click()
  await page.waitForURL((url) => url.pathname.startsWith('/app/') || url.pathname === '/onboarding')
  await page.evaluate(() => {
    const raw = localStorage.getItem('c3one-auth')
    if (!raw) return
    const parsed = JSON.parse(raw)
    if (parsed.state?.user) {
      parsed.state.user.profileCompletedAt = new Date().toISOString()
      parsed.state.hasCompletedProfile = true
      localStorage.setItem('c3one-auth', JSON.stringify(parsed))
    }
  })
}
