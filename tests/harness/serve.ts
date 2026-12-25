import { execFileSync } from 'node:child_process'
import { preview } from 'vite'

/** 建置並開啟測試頁。每個平行程序使用自己的輸出資料夾與連接埠。 */
export async function serveHarness(page: string, parallelIndex: number) {
  const outDir = `node_modules/.tmp/harness-${parallelIndex}`
  // Playwright 的模組載入器與 Babel 衝突，必須在獨立程序建置
  execFileSync(process.execPath, [
    'node_modules/vite/bin/vite.js',
    'build',
    '--config=tests/harness/vite.config.ts',
    `--outDir=${outDir}`,
    '--logLevel=error',
  ])
  const server = await preview({
    configFile: false,
    base: '/japan-roadtrip-2027/',
    build: { outDir },
    preview: { port: 4180 + parallelIndex, strictPort: true },
  })
  return {
    url: new URL(`tests/harness/${page}`, server.resolvedUrls!.local[0]).href,
    close: () => server.close(),
  }
}
