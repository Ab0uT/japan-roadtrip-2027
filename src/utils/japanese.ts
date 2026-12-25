import { jaModel, Parser } from 'budoux'

const parser = new Parser(jaModel)

/** 清單裡的短項目，例如「かつお節・」 */
const LIST_ITEM = /^.{1,8}[・、]$/

/**
 * 依語意把日文分成小段，換行只發生在各段之間。
 * 先在「・」「、」之後分開，短項目保持完整：BudouX 適合一般句子，遇到食材清單會拆出「かつ／お節」。
 */
export function splitPhrases(text: string): string[] {
  return text.split(/(?<=[・、])/).flatMap((part) => (LIST_ITEM.test(part) ? part : parser.parse(part)))
}
