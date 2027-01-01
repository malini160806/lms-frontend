import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers.js'

test.describe('Batches & Enrolments', () => {
  test('switching course filter never leaves another course\'s roster showing', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/batches')

    const filter = page.locator('.admin-batches-filter')
    await expect(filter).toBeVisible()
    const options = await filter.locator('option').allTextContents()
    expect(options.length).toBeGreaterThan(1)

    // Pick a batch under "All courses", then switch to a specific course that
    // does not contain that batch - its roster card must not linger.
    const firstCard = page.locator('.admin-batch-card').first()
    const firstCardName = (await firstCard.locator('.admin-batch-card__name').textContent())?.trim()
    await firstCard.click()
    const rosterHeading = page.locator('.card h2.heading-sm', { hasText: 'roster' })
    await expect(rosterHeading).toContainText(firstCardName)

    const courseValues = await filter.locator('option').evaluateAll((opts) => opts.map((o) => o.value))
    for (const value of courseValues.slice(1)) {
      await filter.selectOption(value)
      const visibleCardNames = await page.locator('.admin-batch-card__name').allTextContents()
      if (await rosterHeading.count()) {
        const headingText = (await rosterHeading.first().textContent()) ?? ''
        expect(visibleCardNames.some((n) => headingText.includes(n.trim()))).toBeTruthy()
      } else {
        // No batches for this course - the roster card must not render at all.
        expect(visibleCardNames.length).toBe(0)
      }
    }
  })

  test('rejects an empty batch name and an invalid date range', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/batches')

    await page.click('button:has-text("Create batch")')
    await expect(page.locator('.modal-content--md')).toBeVisible()

    // All fields empty - every required-field error shows up.
    await page.click('.modal-content--md button:has-text("Create")')
    await expect(page.getByText('Batch name is required.')).toBeVisible()
    await expect(page.getByText('Start date is required.')).toBeVisible()
    await expect(page.getByText('End date is required.')).toBeVisible()

    // Invalid date range (end before start) is rejected once the other fields are valid.
    await page.fill('.modal-content--md input:not([type="date"])', 'Regression Test Batch')
    const dateInputs = page.locator('.modal-content--md input[type="date"]')
    await dateInputs.nth(0).fill('2027-06-10')
    await dateInputs.nth(1).fill('2027-06-01')
    await page.click('.modal-content--md button:has-text("Create")')
    await expect(page.getByText('End date must be on or after the start date.')).toBeVisible()
  })

  test('a newly created batch is shown and selected', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/batches')

    await page.click('button:has-text("Create batch")')
    await page.fill('.modal-content--md input:not([type="date"])', 'E2E Regression Batch')
    const dateInputs = page.locator('.modal-content--md input[type="date"]')
    await dateInputs.nth(0).fill('2027-01-01')
    await dateInputs.nth(1).fill('2027-03-01')
    await page.click('.modal-content--md button:has-text("Create")')

    await expect(page.locator('.modal-content--md')).toHaveCount(0)
    await expect(page.locator('.admin-batch-card', { hasText: 'E2E Regression Batch' })).toBeVisible()
    await expect(page.locator('.card h2.heading-sm', { hasText: 'roster' })).toContainText('E2E Regression Batch')
  })
})
