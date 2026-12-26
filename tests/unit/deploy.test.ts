import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const workflow = read('.github/workflows/deploy.yml')

/** 取出頂層或工作層的一段設定，不含註解 */
function block(name: string, indent = '') {
  const lines = workflow.split('\n').filter((line) => !line.trim().startsWith('#'))
  const start = lines.indexOf(`${indent}${name}:`)
  expect(start, name).toBeGreaterThanOrEqual(0)
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((line) => line.trim() && !line.startsWith(`${indent} `))
  return (end < 0 ? rest : rest.slice(0, end)).filter((line) => line.trim())
}

test('FR-022 只有手動觸發，沒有其他流程', () => {
  expect(readdirSync(new URL('../../.github/workflows', import.meta.url))).toEqual(['deploy.yml'])
  expect(block('on')).toEqual(['  workflow_dispatch:'])
})

test('FR-022 全部檢查通過後才發布', () => {
  const steps = block('test', '  ').join('\n')
  const order = ['npm ci', 'npm run lint', 'npm test', 'npm run e2e', 'actions/upload-pages-artifact'].map((step) => steps.indexOf(step))
  expect(order.every((position) => position > 0)).toBe(true)
  expect(order).toEqual(order.toSorted((a, b) => a - b))
  expect(steps).toContain("if: github.ref == 'refs/heads/main'")
  expect(workflow).not.toContain('continue-on-error')
  expect(block('deploy', '  ')).toContain('    needs: test')
})

test('FR-022 使用的動作固定到完整的 commit', () => {
  const uses = [...workflow.matchAll(/uses: (\S+)/g)].map(([, action]) => action)
  expect(uses).toHaveLength(4)
  for (const action of uses) expect(action).toMatch(/^actions\/[\w-]+@[0-9a-f]{40}$/)
})

test('FR-022 README 寫明發布與復原步驟，不再提供單一 HTML 下載', () => {
  const readme = read('README.md')
  for (const text of ['## 第一次發布新版', '## 復原', 'legacy-v5.2', 'GitHub Actions', 'Run workflow']) expect(readme).toContain(text)
  expect(read('README.txt')).toContain('不提供單一 HTML 檔下載')
})
