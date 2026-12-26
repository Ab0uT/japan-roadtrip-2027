import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import type { Plugin, Rolldown } from 'vite'
import { defineConfig } from 'vitest/config'

/** 延後載入的檔案（目前只有地圖程式），包含樣式與 worker，不含頁面一開始就使用的檔案。 */
function lazyFiles(bundle: Rolldown.OutputBundle) {
  const collect = (start: string[], follow: (chunk: Rolldown.OutputChunk) => string[]) => {
    const found = new Set<string>()
    const queue = [...start]
    for (let name = queue.pop(); name; name = queue.pop()) {
      if (found.has(name)) continue
      found.add(name)
      const item = bundle[name]
      if (item?.type === 'chunk')
        queue.push(...follow(item), ...(item.viteMetadata?.importedCss ?? []), ...(item.viteMetadata?.importedAssets ?? []))
    }
    return found
  }
  const entries = Object.values(bundle).flatMap((item) => (item.type === 'chunk' && item.isEntry ? [item.fileName] : []))
  const initial = collect(entries, (chunk) => chunk.imports)
  const all = collect(entries, (chunk) => [...chunk.imports, ...chunk.dynamicImports])
  return new Set([...all].filter((name) => !initial.has(name)))
}

const MAP_DATA = 'map/route.pmtiles'

/** 建置後掃描輸出目錄，把檔案清單與內容雜湊填入 sw.js，讓離線快取隨每次建置更新。 */
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    writeBundle({ dir }, bundle) {
      if (!dir) throw new Error('service-worker：找不到建置輸出目錄')

      const lazy = lazyFiles(bundle)
      const files = readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .filter((file) => statSync(join(dir, file)).isFile())
        .map((file) => file.replaceAll('\\', '/'))
        // 地圖程式與資料另外快取，不列入核心
        .filter((file) => file !== 'sw.js' && !file.endsWith('.map') && !file.startsWith('map/') && !lazy.has(file))
        .sort()

      const template = readFileSync(join(import.meta.dirname, 'sw.js'), 'utf8')
      const hash = createHash('sha256').update(template)
      for (const file of files) hash.update(file).update(readFileSync(join(dir, file)))

      // 程式檔名已含雜湊；資料檔名固定，以內容雜湊區分版本，未變更就不必重新下載
      const version = createHash('sha256').update(readFileSync(join(dir, MAP_DATA))).digest('hex').slice(0, 12)
      const mapFiles = [...[...lazy].sort(), `${MAP_DATA}?v=${version}`]
      hash.update(mapFiles.join())

      const toList = (names: string[]) => JSON.stringify(names.map((name) => `./${name}`), null, 2)
      const output = template
        .replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__PRECACHE_FILES__', toList(files))
        .replace('__MAP_FILES__', toList(mapFiles))
      writeFileSync(join(dir, 'sw.js'), output)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 的專案子路徑
  base: '/japan-roadtrip-2027/',
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    serviceWorker(),
  ],
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
})
