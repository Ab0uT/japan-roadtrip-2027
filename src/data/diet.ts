import type { CardContent } from '../controls/DisplayCard/content.ts'

export interface Ingredient {
  name: string
  ja: string
  en: string
}

/** 順序對應儲存的 diet-0 至 diet-14，不可更動 */
export const INGREDIENTS: readonly Ingredient[] = [
  { name: '牛肉', ja: '牛肉・牛肉エキス', en: 'beef and beef extract' },
  { name: '豬肉', ja: '豚肉・豚骨・ラード', en: 'pork, pork broth and lard' },
  { name: '雞肉', ja: '鶏肉・鶏ガラ', en: 'chicken and chicken broth' },
  { name: '羊肉', ja: '羊肉', en: 'lamb and mutton' },
  { name: '其他肉類', ja: 'その他の肉・肉エキス', en: 'other meat and meat extract' },
  { name: '魚類', ja: '魚・かつお節・煮干し', en: 'fish and fish stock' },
  { name: '甲殼類／貝類', ja: 'えび・かに・貝類', en: 'shellfish and crustaceans' },
  { name: '蛋類', ja: '卵', en: 'eggs' },
  { name: '乳製品', ja: '乳製品', en: 'dairy' },
  { name: '明膠', ja: 'ゼラチン', en: 'gelatin' },
  { name: '蜂蜜', ja: 'はちみつ', en: 'honey' },
  { name: '五辛', ja: 'ねぎ・にんにく・にら・らっきょう・玉ねぎなど', en: 'alliums such as onion and garlic' },
  { name: '酒精', ja: 'アルコール', en: 'alcohol' },
  { name: '花生／堅果', ja: '落花生・木の実類', en: 'peanuts and tree nuts' },
  { name: '小麥／麩質', ja: '小麦・グルテン', en: 'wheat and gluten' },
]

export type DietReason = 'preference' | 'allergy'

/** 值會存入瀏覽器，不可更動 */
export const DIET_REASONS: readonly { value: DietReason; label: string }[] = [
  { value: 'preference', label: '個人偏好／文化因素' },
  { value: 'allergy', label: '過敏（須確認交叉接觸）' },
]

/** 給店員看的詢問卡；過敏時改為請店家確認原料與共用設備。 */
export function dietCard(selected: readonly Ingredient[], reason: DietReason): CardContent {
  if (!selected.length)
    return { title: '尚未選擇食材', ja: '避けたい食材を選択してください。', en: 'Select ingredients to avoid.' }

  const title = selected.map(({ name }) => name).join('、')
  const ja = selected.map((item) => item.ja).join('、')
  const en = selected.map((item) => item.en).join(', ')
  return reason === 'allergy'
    ? {
        title,
        ja: `${ja}に食物アレルギーがあります。原材料と共用の調理器具・油を確認してください。安全かどうか分からない場合は教えてください。`,
        en: `I have a food allergy to: ${en}. Please check the ingredients, shared equipment and cooking oil. Tell me if you cannot confirm safety.`,
      }
    : {
        title,
        ja: `${ja}は食べられません。だしや調味料にも入っていませんか？`,
        en: `I cannot eat: ${en}. Does the dish contain any of these in the broth or seasonings?`,
      }
}
