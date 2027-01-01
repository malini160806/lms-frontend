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

export async function loginAsStudent(page) {
  await page.goto('/login')
  await page.locator('input[type="email"]:visible').first().fill(CREDS.student.email)
  await page.locator('input[type="password"]:visible').first().fill(CREDS.student.password)
  await page.locator('button[type="submit"]:visible').first().click()
  await page.waitForURL(/\/app\//)
}
