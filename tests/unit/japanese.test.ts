import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { splitPhrases } from '../../src/utils/japanese.ts'

const legacy = readFileSync(new URL('../fixtures/legacy-v5.2.html', import.meta.url), 'utf8')

/** 舊版腳本中的二維陣列，第 2 欄是日文 */
function japanese(name: string): string[] {
  const start = legacy.indexOf(`${name}=[[`) + name.length + 1
  return (JSON.parse(legacy.slice(start, legacy.indexOf(']]', start) + 2)) as string[][]).map((row) => row[1])
}

describe('FR-013 日文分段', () => {
  test('分段後的文字與原文完全相同', () => {
    const texts = [...japanese('helpP'), ...japanese('dietP'), ...[...legacy.matchAll(/data-jp="([^"]+)"/g)].map((match) => match[1])]
    expect(texts).toHaveLength(11 + 15 + 14)
    for (const text of [...texts, texts.join('、')]) expect(splitPhrases(text).join('')).toBe(text)
  })

  test('句子依語意分段，食材名稱不會被拆開', () => {
    expect(splitPhrases('救急車を呼んでください。')).toEqual(['救急車を', '呼んでください。'])
    expect(splitPhrases('魚・かつお節・煮干し、卵、乳製品')).toEqual(['魚・', 'かつお節・', '煮干し、', '卵、', '乳製品'])
  })
})
