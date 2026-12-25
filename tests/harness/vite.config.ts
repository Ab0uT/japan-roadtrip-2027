import { mergeConfig } from 'vite'
import siteConfig from '../../vite.config.ts'

// 用網站的建置設定產生測試頁，由 playwright.config.ts 在測試前建置一次
export default mergeConfig(siteConfig, {
  build: {
    outDir: 'node_modules/.tmp/harness',
    emptyOutDir: true,
    rolldownOptions: { input: ['tests/harness/controls.html', 'tests/harness/scene.html', 'tests/harness/display.html'] },
  },
})
