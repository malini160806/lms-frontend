import { test, expect } from '@playwright/test'
import { loginAsAdmin, loginAsStudent } from './helpers.js'

// Verifies the viewport-constrained shell architecture (GLOBAL_LAYOUT_AUDIT.md):
// the navigation chrome (icon rail / secondary sidebar / admin sidebar on
// laptop, bottom nav on mobile) must never move when the main content
// scrolls, and the document itself must never scroll - only the shell's own
// content region does. Checked with real pixel geometry, not screenshot
// diffing, per the brief's "do not rely solely on screenshot similarity".

async function scrollContentThrough(page, selector) {
  const positions = []
  for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
    const result = await page.evaluate(
      ({ sel, frac }) => {
        const el = document.querySelector(sel)
        if (!el) return null
        el.scrollTop = Math.round(el.scrollHeight * frac)
        return {
          scrollTop: el.scrollTop,
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          windowScrollY: window.scrollY,
          docScrollHeight: document.documentElement.scrollHeight,
          docClientHeight: document.documentElement.clientHeight,
        }
      },
      { sel: selector, frac: fraction },
    )
    await page.waitForTimeout(50)
    positions.push(result)
  }
  return positions
}

const STUDENT_ROUTES = ['/app/profile', '/app/syllabus', '/app/lectures', '/app/home']
const ADMIN_ROUTES = ['/admin/results', '/admin/feedback', '/admin/users']

test.describe('Student shell - navigation chrome never moves with content scroll', () => {
  for (const route of STUDENT_ROUTES) {
    test(`${route}: icon rail / secondary sidebar stay fixed, document never scrolls`, async ({ page }, testInfo) => {
      await loginAsStudent(page)
      await page.goto(route)
      await page.waitForLoadState('networkidle')

      const isLaptop = testInfo.project.name === 'laptop'
      const fixedSelector = isLaptop ? '.icon-rail' : '.bottom-nav'
      const fixedEl = page.locator(fixedSelector)
      await expect(fixedEl).toBeVisible()
      const rectBefore = await fixedEl.evaluate((el) => el.getBoundingClientRect().top)

      const secondary = isLaptop ? page.locator('.secondary-sidebar') : null
      const secondaryRectBefore = secondary ? await secondary.evaluate((el) => el.getBoundingClientRect().top) : null

      const positions = await scrollContentThrough(page, '.app-shell__content')

      // The document itself must never have scrolled - only the content pane.
      for (const p of positions) {
        expect(p.windowScrollY).toBe(0)
      }

      const rectAfter = await fixedEl.evaluate((el) => el.getBoundingClientRect().top)
      expect(rectAfter).toBe(rectBefore)

      if (secondary) {
        const secondaryRectAfter = await secondary.evaluate((el) => el.getBoundingClientRect().top)
        expect(secondaryRectAfter).toBe(secondaryRectBefore)
      }
    })
  }
})

test.describe('Admin shell - sidebar never moves with content scroll', () => {
  for (const route of ADMIN_ROUTES) {
    test(`${route}: admin sidebar stays fixed, document never scrolls`, async ({ page }, testInfo) => {
      await loginAsAdmin(page)
      await page.goto(route)
      await page.waitForLoadState('networkidle')

      const isLaptop = testInfo.project.name === 'laptop'
      const sidebar = page.locator('.admin-sidebar')
      if (isLaptop) {
        await expect(sidebar).toBeVisible()
      }
      const rectBefore = isLaptop ? await sidebar.evaluate((el) => el.getBoundingClientRect().top) : null

      const positions = await scrollContentThrough(page, '.admin-shell__content')
      for (const p of positions) {
        expect(p.windowScrollY).toBe(0)
      }

      if (isLaptop) {
        const rectAfter = await sidebar.evaluate((el) => el.getBoundingClientRect().top)
        expect(rectAfter).toBe(rectBefore)
      }
    })
  }
})

test.describe('Peer-card layouts do not leave a gap under the shorter card', () => {
  test('Profile: Topic mastery map matches Send feedback card height', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'laptop', 'stacked single-column below 1024px by design')
    await loginAsStudent(page)
    await page.goto('/app/profile')
    await page.waitForLoadState('networkidle')
    const heights = await page.evaluate(() => {
      const grid = document.querySelector('.profile-top-grid')
      const [a, b] = Array.from(grid.children)
      return [a.getBoundingClientRect().height, b.getBoundingClientRect().height]
    })
    expect(Math.abs(heights[0] - heights[1])).toBeLessThan(2)
  })

  test('Results & Analytics: question-wise accuracy matches student attempts card height', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'laptop', 'stacked single-column below 1024px by design')
    await loginAsAdmin(page)
    await page.goto('/admin/results')
    await page.waitForLoadState('networkidle')
    const heights = await page.evaluate(() => {
      const grid = document.querySelector('.admin-results-grid')
      const [a, b] = Array.from(grid.children)
      return [a.getBoundingClientRect().height, b.getBoundingClientRect().height]
    })
    expect(Math.abs(heights[0] - heights[1])).toBeLessThan(2)
  })
})
