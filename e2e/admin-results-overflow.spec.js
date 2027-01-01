import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers.js'

test.describe('Results & Analytics has no horizontal overflow on mobile', () => {
  test.skip(({ viewport }) => !viewport || viewport.width > 1024, 'mobile-only regression')

  test('document does not scroll horizontally at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await loginAsAdmin(page)
    await page.goto('/admin/results')
    await page.waitForTimeout(200)

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1)
  })
})
