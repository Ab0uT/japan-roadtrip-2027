import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** 建置後掃描輸出目錄，把檔案清單與內容雜湊填入 sw.js，讓離線快取隨每次建置更新。 */
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    writeBundle({ dir }) {
      if (!dir) throw new Error('service-worker：找不到建置輸出目錄')

      const files = readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .filter((file) => statSync(join(dir, file)).isFile())
        .map((file) => file.replaceAll('\\', '/'))
        // 地圖資料另外快取，不列入核心
        .filter((file) => file !== 'sw.js' && !file.endsWith('.map') && !file.startsWith('map/'))
        .sort()

      const template = readFileSync(join(import.meta.dirname, 'sw.js'), 'utf8')
      const hash = createHash('sha256').update(template)
      for (const file of files) hash.update(file).update(readFileSync(join(dir, file)))

      const output = template
        .replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__PRECACHE_FILES__', JSON.stringify(files.map((file) => `./${file}`), null, 2))
      writeFileSync(join(dir, 'sw.js'), output)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 的專案子路徑
  base: '/japan-roadtrip-2027/',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    serviceWorker(),
  ],
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
})
