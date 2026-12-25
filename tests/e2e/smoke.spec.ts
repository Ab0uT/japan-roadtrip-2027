import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, test } from '@playwright/test'

test('建置後的網站可在部署子路徑開啟', async ({ page }) => {
  const response = await page.goto('./')

  expect(response?.status()).toBe(200)
  expect(new URL(page.url()).pathname).toBe('/japan-roadtrip-2027/')
  await expect(page.locator('#root > *').first()).toBeAttached()
})

test('舊版頁面可開啟，並有 22 個章節', async ({ page }) => {
  await page.goto(pathToFileURL(join(import.meta.dirname, '../fixtures/legacy-v5.2.html')).href)

  await expect(page.locator('section[id]')).toHaveCount(22)
})
