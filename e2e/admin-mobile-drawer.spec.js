import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers.js'

test.describe('Admin mobile nav drawer', () => {
  test.skip(({ viewport }) => !viewport || viewport.width > 1024, 'mobile-only regression')

  test('opens, backdrop does not block sidebar links, and closes after navigating', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/dashboard')

    await page.click('.admin-topbar__menu-btn')
    const sidebar = page.locator('.admin-sidebar')
    await expect(sidebar).toHaveCSS('transform', /matrix\(1, 0, 0, 1, 0, 0\)|none/)

    // The backdrop must paint below the drawer, not above it, so a click on
    // a nav link actually hits the link rather than the scrim.
    const usersLink = page.locator('.admin-sidebar__link', { hasText: 'Users' })
    await usersLink.click()
    await page.waitForURL(/\/admin\/users$/)

    // Drawer closes itself on navigation.
    await expect(page.locator('.admin-shell')).not.toHaveClass(/is-drawer-open/)
  })

  test('closes on Escape and restores focus to the menu button', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/dashboard')

    const menuBtn = page.locator('.admin-topbar__menu-btn')
    await menuBtn.click()
    await expect(page.locator('.admin-shell')).toHaveClass(/is-drawer-open/)

    await page.keyboard.press('Escape')
    await expect(page.locator('.admin-shell')).not.toHaveClass(/is-drawer-open/)
    await expect(menuBtn).toBeFocused()
  })

  test('closes when clicking the backdrop', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/dashboard')

    await page.click('.admin-topbar__menu-btn')
    await expect(page.locator('.admin-shell')).toHaveClass(/is-drawer-open/)

    await page.click('.admin-sidebar-scrim', { position: { x: 300, y: 300 } })
    await expect(page.locator('.admin-shell')).not.toHaveClass(/is-drawer-open/)
  })

  test('off-canvas nav links are not keyboard-focusable while closed', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/dashboard')

    const firstLink = page.locator('.admin-sidebar__link').first()
    await expect(firstLink).not.toBeVisible()
    const visibility = await firstLink.evaluate((el) => getComputedStyle(el.closest('.admin-sidebar')).visibility)
    expect(visibility).toBe('hidden')
  })
})
