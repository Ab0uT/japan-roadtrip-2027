import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

// Git 版本 f4fcf1a 中 index.html 的 blob SHA；舊版頁面是比對基準，不得修改。
const LEGACY_BLOB_SHA = '3cee06f4b4d7ad8a67473c87443d2ddcaa5d9d4e'

test('舊版頁面與 f4fcf1a 的 index.html 相同', () => {
  const file = join(import.meta.dirname, '../fixtures/legacy-v5.2.html')
  // Windows 取出檔案時可能換成 CRLF，先還原成 Git 儲存的 LF 再計算
  const content = Buffer.from(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'))
  const sha = createHash('sha1').update(`blob ${content.length}\0`).update(content).digest('hex')

  expect(sha).toBe(LEGACY_BLOB_SHA)
})
