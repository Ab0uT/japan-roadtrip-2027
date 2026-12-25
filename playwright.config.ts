import { defineConfig, devices } from '@playwright/test'

const url = 'http://localhost:4173/japan-roadtrip-2027/'

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'node_modules/.tmp/playwright',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: url,
    // 使用電腦已安裝的 Chrome，不另外下載瀏覽器
    channel: 'chrome',
    locale: 'zh-TW',
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url,
  },
})
