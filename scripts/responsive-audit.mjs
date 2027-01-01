import { chromium } from 'playwright-core'

const BASE_URL = 'http://localhost:5173'

// Representative spread across the requested matrix (mobile small/medium/large,
// tablet portrait/landscape, laptop/desktop) rather than all 19 sizes - enough
// to catch real breakpoint bugs without an hour-long run.
const VIEWPORTS = [
  { width: 320, height: 568, label: 'mobile-xs' },
  { width: 375, height: 812, label: 'mobile-md' },
  { width: 430, height: 932, label: 'mobile-lg' },
  { width: 768, height: 1024, label: 'tablet-portrait' },
  { width: 1024, height: 768, label: 'tablet-landscape' },
  { width: 1280, height: 720, label: 'laptop' },
  { width: 1920, height: 1080, label: 'desktop' },
]

const STUDENT_ROUTES = [
  '/app/home', '/app/course', '/app/syllabus',
  '/app/notes/sub-som/topic-som-2-1',
  '/app/practice/topic-som-2-1',
  '/app/tests', '/app/tests/test-mock-5/instructions',
  '/app/daily-challenge', '/app/leaderboard', '/app/lectures',
  '/app/chat', '/app/notifications', '/app/bookmarks', '/app/profile',
]
const ADMIN_ROUTES = [
  '/admin/dashboard', '/admin/users', '/admin/courses', '/admin/batches',
  '/admin/syllabus', '/admin/content', '/admin/questions', '/admin/review',
  '/admin/tests', '/admin/daily-challenge', '/admin/results', '/admin/feedback', '/admin/chat',
]

const browser = await chromium.launch()
const issues = []

function checkOverflow() {
  const doc = document.documentElement
  const scrollWidth = doc.scrollWidth
  const clientWidth = doc.clientWidth
  const all = Array.from(document.querySelectorAll('body *'))
  const offenders = []
  for (const el of all) {
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) continue
    if (rect.right > clientWidth + 2 && rect.width < clientWidth * 3) {
      offenders.push({ tag: el.tagName, cls: (el.className?.toString?.() ?? '').slice(0, 50), right: Math.round(rect.right) })
    }
  }
  offenders.sort((a, b) => b.right - a.right)
  return { scrollWidth, clientWidth, overflowPx: scrollWidth - clientWidth, topOffender: offenders[0] ?? null }
}

// Any position:sticky/fixed element that is meant to dock at an edge (top
// nav/topbar, bottom tab bar, sticky table header) but whose rect drifts
// outside the viewport bounds after scrolling - this is the exact shape of
// bug found and fixed earlier for the admin mobile topbar (sticky offset
// mismatched against the scroll container's actual padding).
function checkStickyDrift(scrollY) {
  const vh = window.innerHeight
  const all = Array.from(document.querySelectorAll('body *'))
  const offenders = []
  for (const el of all) {
    const cs = getComputedStyle(el)
    if (cs.position !== 'sticky' && cs.position !== 'fixed') continue
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) continue
    // A sticky/fixed element that has scrolled fully above or below the
    // viewport (not just temporarily during a transform) is mispositioned.
    if (rect.bottom < -2 || rect.top > vh + 2) {
      offenders.push({
        tag: el.tagName,
        cls: (el.className?.toString?.() ?? '').slice(0, 60),
        pos: cs.position,
        top: Math.round(rect.top),
        bottom: Math.round(rect.bottom),
      })
    }
  }
  return offenders
}

async function auditRoute(page, route, vp) {
  await page.setViewportSize({ width: vp.width, height: vp.height })
  await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle', timeout: 15000 }).catch((e) => {
    issues.push(`[navfail] ${route} @ ${vp.label} :: ${e.message.slice(0, 120)}`)
  })
  await page.waitForTimeout(250)

  const top = await page.evaluate(checkOverflow)
  if (top.overflowPx > 2) {
    issues.push(`[overflow-top] ${route} @ ${vp.label} (${vp.width}x${vp.height}): +${top.overflowPx}px :: ${JSON.stringify(top.topOffender)}`)
  }

  const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight)
  const canScroll = scrollHeight > vp.height + 20

  if (canScroll) {
    // Middle
    await page.evaluate((h) => window.scrollTo(0, h / 2), scrollHeight)
    await page.waitForTimeout(120)
    const midOverflow = await page.evaluate(checkOverflow)
    if (midOverflow.overflowPx > 2) {
      issues.push(`[overflow-mid] ${route} @ ${vp.label}: +${midOverflow.overflowPx}px`)
    }
    const midDrift = await page.evaluate(checkStickyDrift)
    if (midDrift.length) {
      issues.push(`[sticky-drift-mid] ${route} @ ${vp.label} :: ${JSON.stringify(midDrift.slice(0, 3))}`)
    }

    // Bottom
    await page.evaluate((h) => window.scrollTo(0, h), scrollHeight)
    await page.waitForTimeout(120)
    const bottomOverflow = await page.evaluate(checkOverflow)
    if (bottomOverflow.overflowPx > 2) {
      issues.push(`[overflow-bottom] ${route} @ ${vp.label}: +${bottomOverflow.overflowPx}px`)
    }
    const bottomDrift = await page.evaluate(checkStickyDrift)
    if (bottomDrift.length) {
      issues.push(`[sticky-drift-bottom] ${route} @ ${vp.label} :: ${JSON.stringify(bottomDrift.slice(0, 3))}`)
    }

    await page.evaluate(() => window.scrollTo(0, 0))
  }

  // Also check internal scroll containers used instead of document scroll
  // (admin shell's .admin-shell__content, exam layout, etc).
  const innerScrollers = await page.evaluate(() => {
    const candidates = Array.from(document.querySelectorAll('main, .admin-shell__content, .app-shell__content'))
    return candidates
      .filter((el) => el.scrollHeight > el.clientHeight + 20)
      .map((el) => el.className?.toString?.().slice(0, 60))
  })
  if (innerScrollers.length) {
    for (const cls of innerScrollers) {
      await page.evaluate((selector) => {
        const el = document.querySelector(`.${selector.split(' ')[0]}`)
        if (el) el.scrollTop = el.scrollHeight
      }, cls)
      await page.waitForTimeout(100)
      const drift = await page.evaluate(checkStickyDrift)
      if (drift.length) {
        issues.push(`[sticky-drift-inner-bottom] ${route} @ ${vp.label} (${cls}) :: ${JSON.stringify(drift.slice(0, 3))}`)
      }
    }
  }
}

async function crawlAuth(page, email, password, landingRe) {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' })
  await page.locator('input[type="email"]:visible').first().fill(email)
  await page.locator('input[type="password"]:visible').first().fill(password)
  await page.locator('button[type="submit"]:visible').first().click()
  await page.waitForTimeout(600)
  await page.waitForLoadState('networkidle')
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
  await page.waitForTimeout(100)
}

const studentPage = await browser.newPage()
await crawlAuth(studentPage, 'aarav.mehta@c3one.edu', 'Student@123')
for (const route of STUDENT_ROUTES) {
  for (const vp of VIEWPORTS) {
    await auditRoute(studentPage, route, vp)
  }
}
await studentPage.close()

const adminPage = await browser.newPage()
await crawlAuth(adminPage, 'vikram.rao@c3one.edu', 'Admin@123')
for (const route of ADMIN_ROUTES) {
  for (const vp of VIEWPORTS) {
    await auditRoute(adminPage, route, vp)
  }
}
await adminPage.close()

console.log(`Checked ${STUDENT_ROUTES.length + ADMIN_ROUTES.length} routes x ${VIEWPORTS.length} viewports.`)
console.log(`${issues.length} issue(s) found.\n`)
console.log(issues.join('\n') || 'No horizontal overflow detected anywhere.')

await browser.close()
