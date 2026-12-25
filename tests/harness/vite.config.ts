import { mergeConfig } from 'vite'
import siteConfig from '../../vite.config.ts'

// 用網站的建置設定產生測試頁，輸出位置由命令列指定
export default mergeConfig(siteConfig, {
  build: {
    emptyOutDir: true,
    rolldownOptions: { input: ['tests/harness/controls.html', 'tests/harness/scene.html'] },
  },
})
