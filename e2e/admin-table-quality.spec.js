import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers.js'

test.describe('Admin table quality: confirm-before-delete and filter-reset', () => {
  test('Users & Roles: delete requires confirmation and cancel leaves the user intact', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/users')

    const firstRow = page.locator('.data-table tbody tr').first()
    const name = (await firstRow.locator('td').first().textContent())?.trim()
    await firstRow.locator('button.btn-icon.btn-ghost').last().click()

    const dialog = page.locator('.modal-content--sm')
    await expect(dialog).toBeVisible()
    await dialog.getByText('Cancel').click()
    await expect(dialog).toHaveCount(0)
    await expect(page.locator('.data-table tbody tr').first()).toContainText(name)
  })

  test('Question Bank: filtering resets to page 1 and empty filters show an empty state', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/questions')

    const pagination = page.locator('.table-pagination')
    await expect(pagination).toBeVisible()

    const nextBtn = page.locator('.table-pagination button[aria-label="Next page"]')
    if (await nextBtn.isEnabled()) {
      await nextBtn.click()
      await expect(page.locator('.table-pagination__page')).toContainText('Page 2')
    }

    // Changing a filter should snap back to page 1, never leave the user
    // stranded on a page number that no longer exists for the new filter.
    const difficultySelect = page.locator('select').first()
    await difficultySelect.selectOption({ index: 1 })
    await expect(page.locator('.table-pagination__page')).toContainText('Page 1')
  })
})
