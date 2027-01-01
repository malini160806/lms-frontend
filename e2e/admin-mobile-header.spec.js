import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers.js'

// Regression test for the mobile AdminTopbar drifting ~12px above the
// viewport on scroll: .admin-topbar's sticky `top` must track
// .admin-shell__content's current padding (--admin-content-pad-y) at every
// breakpoint, not just the desktop one.
test.describe('Admin topbar stays pinned to the viewport top on mobile', () => {
  test.skip(({ viewport }) => !viewport || viewport.width > 1024, 'mobile-only regression')

  test('topbar top edge never goes negative while scrolling', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/users')

    const topbar = page.locator('.admin-topbar')
    await expect(topbar).toBeVisible()

    await page.evaluate(() => {
      document.querySelector('.admin-shell__content').scrollTop = 400
    })
    await page.waitForTimeout(150)

    const box = await topbar.boundingBox()
    expect(box).not.toBeNull()
    expect(box.y).toBeGreaterThanOrEqual(-0.5)
  })
})
