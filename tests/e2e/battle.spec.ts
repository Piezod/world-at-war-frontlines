import { expect, test } from '@playwright/test'

test('loads the tactical battlefield', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('NORMANDY — 1944')).toBeVisible()
  await expect(page.getByRole('button', { name: 'TACTICAL PAUSE' })).toBeVisible()
  await expect(page.getByLabel('Tactical battlefield')).toBeVisible()
})
