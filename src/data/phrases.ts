export interface Phrase {
  zh: string
  ja: string
  romaji: string
}

/** 可點選展示的句子 */
export const PHRASES: readonly Phrase[] = [
  { zh: '不好意思', ja: 'すみません', romaji: 'sumimasen' },
  { zh: '謝謝', ja: 'ありがとうございます', romaji: 'arigatou gozaimasu' },
  { zh: '不懂日文', ja: '日本語がわかりません', romaji: 'nihongo ga wakarimasen' },
  { zh: '請說慢一點', ja: 'ゆっくりお願いします', romaji: 'yukkuri onegaishimasu' },
  { zh: '兩位／四位', ja: '二人です／四人です', romaji: 'futari / yonin desu' },
  { zh: '請結帳', ja: 'お会計お願いします', romaji: 'okaikei onegaishimasu' },
  { zh: '可以刷卡嗎', ja: 'カードは使えますか', romaji: 'kaado wa tsukaemasu ka' },
  { zh: '廁所在哪', ja: 'トイレはどこですか', romaji: 'toire wa doko desu ka' },
  { zh: '有預約', ja: '予約しています', romaji: 'yoyaku shiteimasu' },
  { zh: '普通汽油加滿', ja: 'レギュラー満タンで', romaji: 'regyuraa mantan de' },
  { zh: '停車場在哪', ja: '駐車場はどこですか', romaji: 'chuushajou wa doko desu ka' },
  { zh: '請幫我', ja: '助けてください', romaji: 'tasukete kudasai' },
  { zh: '發生事故', ja: '事故が起きました', romaji: 'jiko ga okimashita' },
  { zh: '請叫救護車', ja: '救急車を呼んでください', romaji: 'kyuukyuusha o yonde kudasai' },
]

/** 常用補充句：中文、日文、英文 */
export const MORE_PHRASES: readonly (readonly [zh: string, ja: string, en: string])[] = [
  ['有沒有英文菜單？', '英語のメニューはありますか？', 'Do you have an English menu?'],
  ['這個多少錢？', 'これはいくらですか？', 'How much is this?'],
  ['可以用現金嗎？', '現金は使えますか？', 'Can I pay in cash?'],
  ['請幫我操作機器。', 'この機械の使い方を教えてください。', 'Could you show me how to use this machine?'],
  ['我有訂房。', '宿泊の予約をしています。', 'I have a hotel reservation.'],
  ['請幫我叫計程車。', 'タクシーを呼んでください。', 'Please call a taxi.'],
  ['請問加油站在哪？', 'ガソリンスタンドはどこですか？', 'Where is the gas station?'],
  ['可以寄放行李嗎？', '荷物を預けられますか？', 'Can I leave my luggage here?'],
]
