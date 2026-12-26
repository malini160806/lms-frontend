// Dev-only tooling: NOT part of the production build.
// Verifies the admin shell's layout architecture (fixed sidebar, sticky
// header, independently scrolling content) across every admin page and a
// matrix of viewport sizes. Prints a PASS/FAIL table; screenshots go to
// .admin-layout-audit/ (git-ignored) for a handful of pages worth eyeballing.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT_DIR = process.env.ADMIN_AUDIT_OUT || path.join(ROOT, '.admin-layout-audit')
const BASE_URL = process.env.BASE_URL || 'http://localhost:5174'
fs.mkdirSync(OUT_DIR, { recursive: true })

const VIEWPORTS = [
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1440, height: 1024 },
  { width: 1920, height: 1080 },
]

const PAGES = [
  { slug: 'dashboard', route: '/admin/dashboard', label: 'Dashboard' },
  { slug: 'users', route: '/admin/users', label: 'Users and Roles' },
  { slug: 'courses', route: '/admin/courses', label: 'Courses' },
  { slug: 'batches', route: '/admin/batches', label: 'Batches and Enrollments' },
  { slug: 'syllabus', route: '/admin/syllabus', label: 'Syllabus Manager' },
  { slug: 'content', route: '/admin/content', label: 'Study Content Editor' },
  { slug: 'questions', route: '/admin/questions', label: 'Question Bank' },
  { slug: 'review', route: '/admin/review', label: 'Review Queue' },
  { slug: 'tests', route: '/admin/tests', label: 'Test Builder' },
  { slug: 'daily-challenge', route: '/admin/daily-challenge', label: 'Daily Challenge Scheduler' },
  { slug: 'results', route: '/admin/results', label: 'Results and Analytics' },
  { slug: 'feedback', route: '/admin/feedback', label: 'Feedback Inbox' },
  { slug: 'chat', route: '/admin/chat', label: 'Chat Moderation' },
]

// Pages worth a human eyeballing a screenshot of (longest / most complex
// content) - kept small so this run stays fast; every page still gets the
// full automated assertion pass at every viewport.
const SCREENSHOT_PAGES = new Set(['dashboard', 'users', 'questions', 'results', 'tests'])

const results = []

function record(slug, viewport, check, pass, detail) {
  results.push({ slug, viewport: `${viewport.width}x${viewport.height}`, check, pass, detail })
}

async function auditPage(page, def, viewport) {
  const vpKey = `${viewport.width}x${viewport.height}`
  await page.setViewportSize(viewport)
  await page.goto(`${BASE_URL}${def.route}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(250)

  const takeShot = SCREENSHOT_PAGES.has(def.slug)
  const shotPrefix = path.join(OUT_DIR, `${def.slug}-${vpKey}`)

  // --- TOP ---
  if (takeShot) await page.screenshot({ path: `${shotPrefix}-top.png` })
  const top = await page.evaluate(() => {
    const sidebar = document.querySelector('.admin-sidebar')
    const topbar = document.querySelector('.admin-topbar')
    const content = document.querySelector('.admin-shell__content')
    return {
      sidebarRect: sidebar?.getBoundingClientRect(),
      topbarRect: topbar?.getBoundingClientRect(),
      docScrollWidth: document.documentElement.scrollWidth,
      docScrollHeight: document.documentElement.scrollHeight,
      windowInnerWidth: window.innerWidth,
      windowInnerHeight: window.innerHeight,
      contentScrollHeight: content?.scrollHeight,
      contentClientHeight: content?.clientHeight,
    }
  })

  record(def.slug, viewport, 'sidebar visible at top', !!top.sidebarRect && top.sidebarRect.top === 0 && top.sidebarRect.height === viewport.height, JSON.stringify(top.sidebarRect))
  record(def.slug, viewport, 'header visible at top', !!top.topbarRect && top.topbarRect.top >= 0 && top.topbarRect.top < viewport.height, JSON.stringify(top.topbarRect))
  record(def.slug, viewport, 'no document horizontal overflow', top.docScrollWidth <= top.windowInnerWidth + 1, `scrollWidth=${top.docScrollWidth} innerWidth=${top.windowInnerWidth}`)
  record(def.slug, viewport, 'no document vertical overflow (page itself does not scroll)', top.docScrollHeight <= top.windowInnerHeight + 1, `scrollHeight=${top.docScrollHeight} innerHeight=${top.windowInnerHeight}`)

  const isScrollable = top.contentScrollHeight > top.contentClientHeight + 1

  // --- MIDDLE ---
  if (isScrollable) {
    await page.evaluate(() => {
      const content = document.querySelector('.admin-shell__content')
      content.scrollTop = content.scrollHeight / 2
    })
    await page.waitForTimeout(150)
  }
  if (takeShot) await page.screenshot({ path: `${shotPrefix}-middle.png` })
  const middle = await page.evaluate(() => {
    const sidebar = document.querySelector('.admin-sidebar')
    const topbar = document.querySelector('.admin-topbar')
    const thead = document.querySelector('.data-table thead th')
    return {
      sidebarRect: sidebar?.getBoundingClientRect(),
      topbarRect: topbar?.getBoundingClientRect(),
      theadRect: thead?.getBoundingClientRect(),
    }
  })
  record(def.slug, viewport, 'sidebar remains visible while scrolled (middle)', !!middle.sidebarRect && middle.sidebarRect.top === 0 && middle.sidebarRect.height === viewport.height, JSON.stringify(middle.sidebarRect))
  record(def.slug, viewport, 'header remains visible while scrolled (middle)', !!middle.topbarRect && middle.topbarRect.top >= -1 && middle.topbarRect.top < viewport.height, JSON.stringify(middle.topbarRect))
  if (middle.theadRect && middle.topbarRect) {
    record(def.slug, viewport, 'table header does not overlap page header', middle.theadRect.top >= middle.topbarRect.bottom - 1, `thead.top=${middle.theadRect.top} topbar.bottom=${middle.topbarRect.bottom}`)
  }

  // --- BOTTOM ---
  await page.evaluate(() => {
    const content = document.querySelector('.admin-shell__content')
    content.scrollTop = content.scrollHeight
  })
  await page.waitForTimeout(150)
  if (takeShot) await page.screenshot({ path: `${shotPrefix}-bottom.png` })
  const bottom = await page.evaluate(() => {
    const sidebar = document.querySelector('.admin-sidebar')
    const topbar = document.querySelector('.admin-topbar')
    const content = document.querySelector('.admin-shell__content')
    const rows = document.querySelectorAll('.data-table tbody tr')
    const lastRow = rows[rows.length - 1]
    const lastEl = content.lastElementChild
    return {
      sidebarRect: sidebar?.getBoundingClientRect(),
      topbarRect: topbar?.getBoundingClientRect(),
      lastRowRect: lastRow?.getBoundingClientRect(),
      lastElRect: lastEl?.getBoundingClientRect(),
      scrollTop: content.scrollTop,
      scrollHeight: content.scrollHeight,
      clientHeight: content.clientHeight,
    }
  })
  record(def.slug, viewport, 'sidebar remains visible while scrolled (bottom)', !!bottom.sidebarRect && bottom.sidebarRect.top === 0 && bottom.sidebarRect.height === viewport.height, JSON.stringify(bottom.sidebarRect))
  record(def.slug, viewport, 'header remains visible while scrolled (bottom)', !!bottom.topbarRect && bottom.topbarRect.top >= -1 && bottom.topbarRect.top < viewport.height, JSON.stringify(bottom.topbarRect))
  record(def.slug, viewport, 'content actually reached its scroll end', Math.abs(bottom.scrollTop + bottom.clientHeight - bottom.scrollHeight) <= 2, `scrollTop=${bottom.scrollTop} clientHeight=${bottom.clientHeight} scrollHeight=${bottom.scrollHeight}`)
  if (bottom.lastRowRect) {
    record(def.slug, viewport, 'last table row reachable (on-screen, not clipped)', bottom.lastRowRect.bottom <= viewport.height + 1 && bottom.lastRowRect.top >= 0, JSON.stringify(bottom.lastRowRect))
  } else if (bottom.lastElRect) {
    record(def.slug, viewport, 'last content element reachable (on-screen, not clipped)', bottom.lastElRect.bottom <= viewport.height + 60, JSON.stringify(bottom.lastElRect))
  }
}

async function main() {
  const browser = await chromium.launch()
  const context = await browser.newContext()
  context.setDefaultTimeout(15000)
  const page = await context.newPage()

  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' })
  await page.locator('input[type="email"]:visible').first().fill('vikram.rao@c3one.edu')
  await page.locator('input[type="password"]:visible').first().fill('Admin@123')
  await page.locator('button[type="submit"]:visible').first().click()
  await page.waitForURL(/\/admin\/dashboard$/, { timeout: 10000 })

  for (const def of PAGES) {
    for (const viewport of VIEWPORTS) {
      try {
        await auditPage(page, def, viewport)
      } catch (err) {
        record(def.slug, viewport, 'ERROR', false, String(err && err.message || err).slice(0, 200))
      }
    }
  }

  await browser.close()

  const failures = results.filter((r) => !r.pass)
  console.log(`\n${results.length} checks run across ${PAGES.length} pages x ${VIEWPORTS.length} viewports.`)
  console.log(`${failures.length} FAILED.\n`)
  if (failures.length) {
    for (const f of failures) {
      console.log(`FAIL  [${f.slug} @ ${f.viewport}] ${f.check} :: ${f.detail}`)
    }
  } else {
    console.log('All checks passed.')
  }
  fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(results, null, 2))
}

main()
