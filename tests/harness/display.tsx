// 只供 tests/e2e/display.spec.ts 使用，不會進入網站
import { createRoot } from 'react-dom/client'
import '../../src/index.css'
import type { CardContent } from '../../src/controls/DisplayCard/content.ts'
import { DisplayCard } from '../../src/controls/DisplayCard/DisplayCard.tsx'
import { applySettings } from '../../src/views/shares/theme/theme.ts'

applySettings()

// 舊版的 11 種求助情境、飲食卡（15 種食材全選、只選 2 種）、只有英文與只有日文的卡片
const CARDS: CardContent[] = [
  {
    title: '需要救護車',
    ja: '救急車を呼んでください。',
    en: 'Please call an ambulance.',
    romaji: 'Kyuukyuusha o yonde kudasai.',
  },
  {
    title: '發生交通事故',
    ja: '交通事故が起きました。警察を呼んでください。',
    en: 'There has been a traffic accident. Please call the police.',
    romaji: 'Koutsuu jiko ga okimashita.',
  },
  {
    title: '我不會說日文',
    ja: '日本語が話せません。',
    en: 'I cannot speak Japanese.',
    romaji: 'Nihongo ga hanasemasen.',
  },
  {
    title: '需要中文口譯',
    ja: '中国語の通訳をお願いします。',
    en: 'I need a Mandarin interpreter.',
    romaji: 'Chuugokugo no tsuuyaku o onegaishimasu.',
  },
  {
    title: '請幫我撥打電話',
    ja: '電話をかけるのを手伝ってください。',
    en: 'Please help me make a phone call.',
    romaji: 'Denwa o kakeru no o tetsudatte kudasai.',
  },
  {
    title: '有人失去意識',
    ja: '意識がない人がいます。',
    en: 'Someone is unconscious.',
    romaji: 'Ishiki ga nai hito ga imasu.',
  },
  {
    title: '車輛故障',
    ja: '車が故障しました。',
    en: 'Our car has broken down.',
    romaji: 'Kuruma ga koshou shimashita.',
  },
  {
    title: '手機無法通話',
    ja: '携帯電話で通話できません。',
    en: 'I cannot make calls with my phone.',
    romaji: 'Keitai denwa de tsuuwa dekimasen.',
  },
  {
    title: '目前位置',
    ja: 'ここが現在地です。',
    en: 'This is our current location.',
    romaji: 'Koko ga genzaichi desu.',
  },
  {
    title: '我需要醫療協助',
    ja: '具合が悪いです。病院に行きたいです。',
    en: 'I feel unwell. I need to go to a hospital.',
    romaji: 'Guai ga warui desu.',
  },
  {
    title: '有人受傷',
    ja: 'けが人がいます。',
    en: 'Someone is injured.',
    romaji: 'Keganin ga imasu.',
  },
  {
    title: '牛肉、豬肉、雞肉、羊肉、其他肉類、魚類、甲殼類／貝類、蛋類、乳製品、明膠、蜂蜜、五辛、酒精、花生／堅果、小麥／麩質',
    ja: '牛肉・牛肉エキス、豚肉・豚骨・ラード、鶏肉・鶏ガラ、羊肉、その他の肉・肉エキス、魚・かつお節・煮干し、えび・かに・貝類、卵、乳製品、ゼラチン、はちみつ、ねぎ・にんにく・にら・らっきょう・玉ねぎなど、アルコール、落花生・木の実類、小麦・グルテンに食物アレルギーがあります。原材料と共用の調理器具・油を確認してください。安全かどうか分からない場合は教えてください。',
    en: 'I have a food allergy to: beef and beef extract, pork, pork broth and lard, chicken and chicken broth, lamb and mutton, other meat and meat extract, fish and fish stock, shellfish and crustaceans, eggs, dairy, gelatin, honey, alliums such as onion and garlic, alcohol, peanuts and tree nuts, wheat and gluten. Please check the ingredients, shared equipment and cooking oil. Tell me if you cannot confirm safety.',
  },
  {
    title: '牛肉、豬肉',
    ja: '牛肉・牛肉エキス、豚肉・豚骨・ラードは食べられません。だしや調味料にも入っていませんか？',
    en: 'I cannot eat: beef and beef extract, pork, pork broth and lard. Does the dish contain any of these in the broth or seasonings?',
  },
  {
    title: '我不會說日文',
    en: 'I cannot speak Japanese.',
  },
  {
    title: '自助加油',
    ja: 'レギュラー満タンで',
  },
]

const index = Number(new URLSearchParams(location.search).get('card'))

createRoot(document.getElementById('root')!).render(
  <main style={{ padding: '1rem', background: 'var(--color-card)' }}>
    <DisplayCard card={CARDS[index]} />
  </main>,
)
