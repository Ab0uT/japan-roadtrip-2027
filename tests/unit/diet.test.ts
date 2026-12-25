import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { CARD_LANGUAGES, cardText, inLanguage, type CardLanguage } from '../../src/controls/DisplayCard/content.ts'
import { DIET_REASONS, dietCard, INGREDIENTS, type DietReason } from '../../src/data/diet.ts'

interface LegacyCase {
  selected: string[]
  cards: Record<DietReason, Record<CardLanguage, { text: string }[]>>
}

const { diet } = JSON.parse(readFileSync(new URL('../fixtures/legacy-expected.json', import.meta.url), 'utf8')) as {
  diet: { ingredients: string[]; single: LegacyCase[]; none: LegacyCase; several: LegacyCase; all: LegacyCase }
}

test('FR-012:diet 15 種食材的名稱與順序和舊版相同', () => {
  expect(INGREDIENTS.map(({ name }) => name)).toEqual(diet.ingredients)
})

test('FR-012:diet 兩種原因與三種語言的文字和舊版相同', () => {
  const cases = [...diet.single, diet.none, diet.several, diet.all]
  expect(cases).toHaveLength(18)
  for (const { selected, cards } of cases)
    for (const { value: reason } of DIET_REASONS)
      for (const { value: language } of CARD_LANGUAGES) {
        const items = INGREDIENTS.filter(({ name }) => selected.includes(name))
        const actual = cardText(inLanguage(dietCard(items, reason), language))
        expect(actual, `${selected.join()} ${reason} ${language}`).toBe(cards[reason][language].map(({ text }) => text).join('\n'))
      }
})
