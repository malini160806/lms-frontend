// Dev-only tooling: NOT part of the production build.
// Screenshots the running app and pixel-diffs it against the Stitch reference
// screen.png files, writing a similarity report.
//
// Usage: node scripts/visual-audit.mjs [filterSubstring]
import { chromium } from 'playwright-core'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const REF_DIR = path.join(ROOT, 'stitch_design_system_generator')
const OUT_DIR = process.env.VISUAL_AUDIT_OUT || path.join(ROOT, '.visual-audit')
const BASE_URL = process.env.BASE_URL || 'http://localhost:5174'

fs.mkdirSync(OUT_DIR, { recursive: true })

const CREDS = {
  student: { email: 'aarav.mehta@c3one.edu', password: 'Student@123' },
  admin: { email: 'vikram.rao@c3one.edu', password: 'Admin@123' },
}

// folder name -> { route, auth, width, height }
const SCREENS = [
  // ---- Mobile (_pro) ----
  { folder: '1._login_sign_up_pro', route: '/login', auth: 'none' },
  { folder: '2._complete_profile_pro', route: '/onboarding', auth: 'student-fresh' },
  { folder: '3._home_pro', route: '/app/home', auth: 'student' },
  { folder: '4._my_course_pro', route: '/app/course', auth: 'student' },
  { folder: '5._syllabus_pro', route: '/app/syllabus', auth: 'student' },
  { folder: '6._notes_reader_pro', route: '/app/notes/sub-som/topic-som-2-1', auth: 'student' },
  { folder: '7._practice_question_pro', route: '/app/practice/topic-som-2-1', auth: 'student' },
  { folder: '8._topic_result_pro', route: '/app/practice/topic-som-2-1/result', auth: 'student', flow: 'complete-practice' },
  { folder: '9._test_list_pro', route: '/app/tests', auth: 'student' },
  { folder: '10._test_instructions_pro', route: '/app/tests/test-mock-5/instructions', auth: 'student' },
  { folder: '11._test_player_pro', route: '/app/tests/test-mock-5/player', auth: 'student' },
  { folder: '12._test_result_pro', route: '/app/tests/test-mock-4/result', auth: 'student' },
  { folder: '13._answer_review_pro', route: '/app/tests/test-mock-4/review', auth: 'student' },
  { folder: '14._daily_challenge_pro', route: '/app/daily-challenge', auth: 'student' },
  { folder: '15._leaderboard_pro', route: '/app/leaderboard', auth: 'student' },
  { folder: '16._lectures_assignments_pro', route: '/app/lectures', auth: 'student' },
  { folder: '17._batch_chat_pro', route: '/app/chat', auth: 'student' },
  { folder: '18._notifications_pro', route: '/app/notifications', auth: 'student' },
  { folder: '19._bookmarks_pro', route: '/app/bookmarks', auth: 'student' },
  { folder: '20._progress_profile_pro', route: '/app/profile', auth: 'student' },

  // ---- Laptop ----
  { folder: 'l1._login_sign_up_laptop', route: '/login', auth: 'none' },
  { folder: 'l2._complete_profile_laptop', route: '/onboarding', auth: 'student-fresh' },
  { folder: 'l3._home_laptop', route: '/app/home', auth: 'student' },
  { folder: 'l4._my_course_laptop', route: '/app/course', auth: 'student' },
  { folder: 'l5._syllabus_laptop', route: '/app/syllabus', auth: 'student' },
  { folder: 'l6._notes_reader_laptop', route: '/app/notes/sub-som/topic-som-2-1', auth: 'student' },
  { folder: 'l7._practice_question_laptop', route: '/app/practice/topic-som-2-1', auth: 'student' },
  { folder: 'l8._test_list_laptop', route: '/app/tests', auth: 'student' },
  { folder: 'l9._test_instructions_laptop', route: '/app/tests/test-mock-5/instructions', auth: 'student' },
  { folder: 'l10._test_player_laptop', route: '/app/tests/test-mock-5/player', auth: 'student' },
  { folder: 'l11._test_result_laptop', route: '/app/tests/test-mock-4/result', auth: 'student' },
  { folder: 'l12._answer_review_laptop', route: '/app/tests/test-mock-4/review', auth: 'student' },
  { folder: 'l13._daily_challenge_laptop', route: '/app/daily-challenge', auth: 'student' },
  { folder: 'l14._leaderboard_laptop', route: '/app/leaderboard', auth: 'student' },
  { folder: 'l15._lectures_assignments_laptop', route: '/app/lectures', auth: 'student' },
  { folder: 'l16._batch_chat_laptop', route: '/app/chat', auth: 'student' },
  { folder: 'l17._notifications_laptop', route: '/app/notifications', auth: 'student' },
  { folder: 'l18._bookmarks_laptop', route: '/app/bookmarks', auth: 'student' },
  { folder: 'l19._progress_profile_laptop', route: '/app/profile', auth: 'student' },

  // ---- Admin (21-33) ----
  { folder: '21._admin_dashboard', route: '/admin/dashboard', auth: 'admin' },
  { folder: '22._users_roles', route: '/admin/users', auth: 'admin' },
  { folder: '23._courses', route: '/admin/courses', auth: 'admin' },
  { folder: '24._batches_enrolments', route: '/admin/batches', auth: 'admin' },
  { folder: '25._syllabus_manager', route: '/admin/syllabus', auth: 'admin' },
  { folder: '26._study_content_editor', route: '/admin/content', auth: 'admin' },
  { folder: '27._question_bank', route: '/admin/questions', auth: 'admin' },
  { folder: '28._review_queue', route: '/admin/review', auth: 'admin' },
  { folder: '29._test_builder', route: '/admin/tests', auth: 'admin' },
  { folder: '30._daily_challenge_scheduler', route: '/admin/daily-challenge', auth: 'admin' },
  { folder: '31._results_analytics', route: '/admin/results', auth: 'admin' },
  { folder: '32._feedback_inbox', route: '/admin/feedback', auth: 'admin' },
  { folder: '33._chat_moderation', route: '/admin/chat', auth: 'admin' },
]

function readRefPng(folder) {
  const p = path.join(REF_DIR, folder, 'screen.png')
  return PNG.sync.read(fs.readFileSync(p))
}

function resizeCanvas(png, width, height) {
  const out = new PNG({ width, height })
  out.data.fill(255)
  PNG.bitblt(png, out, 0, 0, Math.min(png.width, width), Math.min(png.height, height), 0, 0)
  return out
}

async function login(page, role) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' })
  if (role === 'none') return
  const creds = role === 'admin' ? CREDS.admin : CREDS.student
  const email = page.locator('input[type="email"]:visible').first()
  const password = page.locator('input[type="password"]:visible').first()
  await email.waitFor({ timeout: 10000 })
  await email.fill(creds.email)
  await password.fill(creds.password)
  await page.locator('button[type="submit"]:visible').first().click()
  await page.waitForTimeout(600)
  await page.waitForLoadState('networkidle')

  // The seed student account has no profileCompletedAt, so a fresh login
  // always lands on /onboarding by design. For screenshotting the *other*
  // student screens we want a profile-complete session - patch the
  // persisted zustand auth store directly rather than driving the 3-step
  // wizard on every run (the wizard itself is covered by the dedicated
  // 'fresh' signup flow below).
  if (role === 'student') {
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
}

async function completePracticeAttempt(page, topicId) {
  await page.goto(`${BASE_URL}/app/practice/${topicId}`, { waitUntil: 'networkidle' })
  for (let i = 0; i < 20; i++) {
    const numeric = page.locator('input[placeholder="Enter numeric answer"]:visible').first()
    if (await numeric.count()) await numeric.fill('1').catch(() => {})
    else {
      const optionA = page.locator('.option-card:visible').first()
      if (await optionA.count()) await optionA.click().catch(() => {})
    }
    const checkBtn = page.locator('button:visible', { hasText: /Check answer/i }).first()
    if (await checkBtn.count()) await checkBtn.click().catch(() => {})
    await page.waitForTimeout(80)
    const nextBtn = page.locator('button:visible', { hasText: /Next question|Finish/i }).first()
    if (!(await nextBtn.count())) break
    await nextBtn.click()
    await page.waitForTimeout(80)
    if (page.url().includes('/result')) break
  }
  await page.waitForURL(/\/result$/, { timeout: 10000 }).catch(() => {})
  await page.waitForLoadState('networkidle')
}

async function main() {
  const filter = process.argv[2]
  const browser = await chromium.launch()
  const results = []

  const contexts = {}
  async function getContext(authKey) {
    if (contexts[authKey]) return contexts[authKey]
    const ctx = await browser.newContext()
    ctx.setDefaultTimeout(10000)
    const page = await ctx.newPage()
    if (authKey === 'admin') await login(page, 'admin')
    else if (authKey === 'student') await login(page, 'student')
    await page.close()
    contexts[authKey] = ctx
    return ctx
  }

  for (const screen of SCREENS) {
    if (filter && !screen.folder.includes(filter)) continue
    const ref = readRefPng(screen.folder)
    const isLaptop = screen.folder.startsWith('l') || /^\d/.test(screen.folder) && ref.width > 1000
    const authKey = screen.auth === 'student-fresh' ? 'fresh' : screen.auth
    try {
      let page
      if (authKey === 'fresh') {
        // onboarding needs a student without profileCompletedAt - use a fresh context, sign up a new account
        const ctx = await browser.newContext()
        ctx.setDefaultTimeout(20000)
        ctx.setDefaultNavigationTimeout(20000)
        page = await ctx.newPage()
        await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' })
        await page.locator('button[role="tab"]:visible', { hasText: 'Sign up' }).first().click()
        await page.locator('input[placeholder="Your full name"]:visible').first().fill('New Student')
        await page.locator('input[type="email"]:visible').first().fill(`new.student.${Date.now()}@c3one.edu`)
        const pwFields = await page.locator('input[type="password"]:visible').all()
        if (pwFields[0]) await pwFields[0].fill('Student@123')
        if (pwFields[1]) await pwFields[1].fill('Student@123')
        await page.locator('button[type="submit"]:visible').first().click()
        // The mock signupRequest has its own ~600ms artificial delay (a
        // setTimeout, invisible to Playwright's networkidle detection), so
        // wait for the actual client-side redirect rather than racing it.
        await page.waitForURL(/\/onboarding$/, { timeout: 10000 })
        await page.waitForLoadState('networkidle')
      } else {
        const ctx = await getContext(authKey === 'none' ? 'none' : authKey)
        page = await ctx.newPage()
      }
      await page.setViewportSize({ width: ref.width, height: ref.height })
      if (screen.flow === 'complete-practice') {
        await completePracticeAttempt(page, 'topic-som-2-1')
      } else {
        await page.goto(`${BASE_URL}${screen.route}`, { waitUntil: 'networkidle' })
      }
      await page.waitForTimeout(400)
      const shotPath = path.join(OUT_DIR, `${screen.folder}.actual.png`)
      await page.screenshot({ path: shotPath })
      await page.close()

      let actual = PNG.sync.read(fs.readFileSync(shotPath))
      if (actual.width !== ref.width || actual.height !== ref.height) {
        actual = resizeCanvas(actual, ref.width, ref.height)
      }
      const diff = new PNG({ width: ref.width, height: ref.height })
      const numDiffPixels = pixelmatch(ref.data, actual.data, diff.data, ref.width, ref.height, {
        threshold: 0.15,
      })
      const total = ref.width * ref.height
      const similarity = (100 * (1 - numDiffPixels / total)).toFixed(2)
      fs.writeFileSync(path.join(OUT_DIR, `${screen.folder}.diff.png`), PNG.sync.write(diff))
      results.push({ folder: screen.folder, route: screen.route, similarity, numDiffPixels, total })
      console.log(`${screen.folder.padEnd(36)} ${screen.route.padEnd(42)} ${similarity}%`)
    } catch (err) {
      results.push({ folder: screen.folder, route: screen.route, error: String(err && err.message || err) })
      console.log(`${screen.folder.padEnd(36)} ERROR: ${String(err && err.message || err).slice(0, 120)}`)
    }
  }

  for (const key of Object.keys(contexts)) await contexts[key].close()
  await browser.close()

  fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(results, null, 2))
  console.log(`\nWrote ${results.length} results to ${path.join(OUT_DIR, 'results.json')}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
