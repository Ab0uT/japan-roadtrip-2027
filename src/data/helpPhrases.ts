import type { CardContent } from '../controls/DisplayCard/content.ts'

/** 大字求助卡的情境。call 依本章「受傷、急病或火災撥 119；事故、犯罪撥 110」填寫，全螢幕時顯示撥號按鈕。 */
export const HELP_PHRASES: readonly CardContent[] = [
  {
    title: '需要救護車',
    ja: '救急車を呼んでください。',
    en: 'Please call an ambulance.',
    romaji: 'Kyuukyuusha o yonde kudasai.',
    call: '119',
  },
  {
    title: '發生交通事故',
    ja: '交通事故が起きました。警察を呼んでください。',
    en: 'There has been a traffic accident. Please call the police.',
    romaji: 'Koutsuu jiko ga okimashita.',
    call: '110',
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
    call: '119',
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
    call: '119',
  },
]
