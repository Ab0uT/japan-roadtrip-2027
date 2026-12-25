import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { cardText, inLanguage, type CardLanguage } from '../../src/controls/DisplayCard/content.ts'
import { HELP_PHRASES } from '../../src/data/helpPhrases.ts'
import { phoneNumber } from '../../src/utils/phone.ts'

interface LegacyCard {
  title: string
  cards: Record<CardLanguage, { lang: string | null; text: string }[]>
}

const legacy = JSON.parse(readFileSync(new URL('../fixtures/legacy-expected.json', import.meta.url), 'utf8')) as { help: LegacyCard[] }

test('FR-012:help 11 種情境在三種語言下的文字與順序和舊版相同', () => {
  expect(HELP_PHRASES).toHaveLength(11)
  const actual = HELP_PHRASES.map((phrase) => ({
    title: phrase.title,
    both: cardText(inLanguage(phrase, 'both')),
    ja: cardText(inLanguage(phrase, 'ja')),
    en: cardText(inLanguage(phrase, 'en')),
  }))
  const text = (lines: { text: string }[]) => lines.map((line) => line.text).join('\n')
  expect(actual).toEqual(legacy.help.map(({ title, cards }) => ({ title, both: text(cards.both), ja: text(cards.ja), en: text(cards.en) })))
})

test('FR-015 從輸入文字取出可撥打的號碼', () => {
  const cases = {
    '000-0000-0000': '00000000000',
    ' +81 90-0000-0000 ': '+819000000000',
    '(00) 0000.0000': '0000000000',
    '０００－００００': '0000000',
    '000-0000 分機 12': '0000000',
    '000-0000#12': '0000000',
    '王先生 000-0000': '0000000',
    '000-0001 / 000-0002': '0000001',
    '': '',
    '   ': '',
    '+': '',
    '取車後填寫': '',
    '12': '',
    '0000000000000000': '',
  }
  for (const [input, expected] of Object.entries(cases)) expect(phoneNumber(input), input).toBe(expected)
})
