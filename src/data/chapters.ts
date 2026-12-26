import type { Motif } from '../controls/Scene/motifs.tsx'

export interface Chapter {
  /** 也是章節網址，舊版連結與書籤會用到，不可更改 */
  id: string
  title: string
  /** 標題上方的小字 */
  eyebrow?: string
  /** 選單使用的短名稱 */
  label: string
  motif: Motif
  /** 章節內可直接前往的段落網址 */
  anchors?: readonly string[]
}

export const CHAPTERS = [
  { id: 'overview', label: '旅遊總覽', title: '旅遊總覽', eyebrow: 'START HERE', motif: 'torii' },
  { id: 'days', label: '每日行程', title: '每日行程｜神社慢旅行', motif: 'torii' },
  { id: 'route', label: '路線地圖', title: '環狀路線地圖', motif: 'lighthouse' },
  { id: 'shrines', label: '神社海岸', title: '神社・海岸自由探索', motif: 'torii' },
  { id: 'shopping-area', label: '採購伴手禮', title: '採購・伴手禮', motif: 'bag' },
  { id: 'budget', label: '費用與住宿', title: '費用與住宿', eyebrow: 'PLAN YOUR SPENDING', motif: 'boat', anchors: ['stay-candidates'] },
  { id: 'prep', label: '行前準備', title: '行前準備｜依需求篩選', eyebrow: 'PERSONAL CHECKLIST', motif: 'bag' },
  { id: 'insurance', label: '租車與保險', title: '租車與保險', motif: 'car' },
  { id: 'road', label: '交通與 ETC', title: '交通、ETC 與每日道路注意', motif: 'car', anchors: ['road-daily', 'road-gear'] },
  {
    id: 'fuel',
    label: '加油與休息站',
    title: '加油站・休息站・租車加油規定',
    motif: 'car',
    anchors: ['fuel-rules', 'fuel-airport', 'fuel-plan', 'fuel-rest', 'fuel-michi', 'fuel-self'],
  },
  { id: 'machines', label: '自助設備', title: '其他自助設備', motif: 'bag' },
  { id: 'apps', label: 'App 準備', title: 'App 與手機準備', motif: 'lighthouse' },
  { id: 'esim', label: 'eSIM 通訊', title: 'eSIM 與通訊備援', motif: 'lighthouse' },
  { id: 'help', label: '緊急求助', title: '緊急求助｜英日雙語', eyebrow: 'EMERGENCY / SOS', motif: 'lighthouse' },
  { id: 'language', label: '實用日語', title: '實用日語', motif: 'boat' },
  { id: 'chairing', label: '露營椅休息', title: '發呆地圖・露營椅休息（チェアリング）', eyebrow: 'CHAIRING / SLOW TRAVEL', motif: 'boat' },
  { id: 'gourmet', label: '美食咖啡', title: '島根美食・咖啡推薦', motif: 'boat' },
  { id: 'food', label: '飲食限制', title: '飲食限制與食材辨識', motif: 'boat' },
  { id: 'culture', label: '文化禮儀', title: '文化與禮儀', motif: 'torii' },
  { id: 'faq', label: '安心旅遊', title: '安心旅遊｜不必過度準備', motif: 'bag' },
  { id: 'emergency', label: '出發前速查', title: '出發前速查與事故提醒', motif: 'car' },
  { id: 'sources', label: '官方資訊', title: '官方資訊與出發前複核', eyebrow: 'REFERENCES', motif: 'lighthouse' },
] as const satisfies readonly Chapter[]

export type ChapterId = (typeof CHAPTERS)[number]['id']
