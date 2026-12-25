import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

type Storage = typeof import('../../src/services/storage.ts')

// 實際操作 legacy-v5.2.html 後，由瀏覽器讀出的 localStorage 內容（電話與地址為測試值）
const LEGACY_DATA = {
  'sanin27-diet-0': '1',
  'sanin27-diet-5': '0',
  'sanin27-large': '1',
  'sanin27-local-contactPhone': '000-0000-0002',
  'sanin27-local-currentPlace': '測試地址',
  'sanin27-local-insPhone': '000-0000-0001',
  'sanin27-local-rentPhone': '000-0000-0000',
  'sanin27-prep-0': '已完成',
  'sanin27-prep-4': '不適用',
  'sanin27-routeMode': 'full',
  'sanin27-theme': 'dark',
  'sanin27-tripMode': 'group',
  'sanin27-v5-budget-airfare': '9500',
  'sanin27-v5-budget-carcost': '16185',
  'sanin27-v5-budget-carcover': '1815',
  'sanin27-v5-budget-hotelcost': '6450',
  'sanin27-v5-budget-meal': '',
  'sanin27-v5-budget-people': '4',
  'sanin27-v5-budget-personalcover': '1100',
  'sanin27-v5-budget-reserve': '2500',
  'sanin27-v5-budget-roads': '7000',
  'sanin27-v5-budget-rooms': '2',
  'sanin27-v5-budget-shopping': '11000',
  'sanin27-v5-budget-tickets': '1000',
  'sanin27-v5-budget-transfer': '3000',
}

const THEMES = ['auto', 'dark', 'light'] as const
const ROUTES = ['short', 'full'] as const
const TRIPS = ['solo', 'group'] as const
const STATUSES = ['尚未準備', '準備中', '已完成', '不適用'] as const

let data: Map<string, string>
let storage: Storage

beforeEach(async () => {
  data = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  })
  // 每項測試重新載入模組，等同重新開啟頁面
  vi.resetModules()
  storage = await import('../../src/services/storage.ts')
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('FR-019 沿用舊版資料', () => {
  test('讀出舊版寫入的每一類資料', () => {
    data = new Map(Object.entries(LEGACY_DATA))
    const { readChoice, readFlag, readNumberText, readText } = storage

    expect(readChoice('theme', THEMES, 'auto')).toBe('dark')
    expect(readFlag('large')).toBe(true)
    expect(readChoice('routeMode', ROUTES, 'short')).toBe('full')
    expect(readChoice('tripMode', TRIPS, 'solo')).toBe('group')
    expect(readChoice('prep-0', STATUSES, '尚未準備')).toBe('已完成')
    expect(readChoice('prep-4', STATUSES, '尚未準備')).toBe('不適用')
    expect(readFlag('diet-0')).toBe(true)
    expect(readFlag('diet-5')).toBe(false)
    expect(readText('local-rentPhone')).toBe('000-0000-0000')
    expect(readText('local-insPhone')).toBe('000-0000-0001')
    expect(readText('local-contactPhone')).toBe('000-0000-0002')
    expect(readText('local-currentPlace')).toBe('測試地址')

    const budget = {
      people: '4',
      rooms: '2',
      airfare: '9500',
      hotelcost: '6450',
      carcost: '16185',
      carcover: '1815',
      roads: '7000',
      // 舊版清空欄位後重新開啟會顯示預設值
      meal: '預設',
      tickets: '1000',
      personalcover: '1100',
      transfer: '3000',
      reserve: '2500',
      shopping: '11000',
    }
    for (const [field, value] of Object.entries(budget))
      expect(readNumberText(`v5-budget-${field as keyof typeof budget}`, '預設'), field).toBe(value)
  })

  test('以舊版的鍵值與格式寫入', () => {
    expect(storage.writeText('theme', 'dark')).toBe(true)
    expect(storage.writeFlag('large', true)).toBe(true)
    expect(storage.writeFlag('diet-5', false)).toBe(true)
    expect(storage.writeText('v5-budget-people', '4')).toBe(true)
    expect(storage.writeText('prep-0', '已完成')).toBe(true)
    expect(storage.writeText('local-currentPlace', '測試地址')).toBe(true)

    expect(Object.fromEntries(data)).toEqual({
      'sanin27-theme': 'dark',
      'sanin27-large': '1',
      'sanin27-diet-5': '0',
      'sanin27-v5-budget-people': '4',
      'sanin27-prep-0': '已完成',
      'sanin27-local-currentPlace': '測試地址',
    })
  })

  test('沒有資料時使用預設值', () => {
    expect(storage.readChoice('routeMode', ROUTES, 'short')).toBe('short')
    expect(storage.readFlag('large')).toBe(false)
    expect(storage.readText('local-rentPhone')).toBe('')
    expect(storage.readNumberText('v5-budget-meal', '800')).toBe('800')
  })

  test('不合法的值回到預設，且不更動已存的資料', () => {
    data.set('sanin27-theme', 'purple')
    data.set('sanin27-prep-0', '不存在的狀態')
    data.set('sanin27-large', 'yes')
    data.set('sanin27-v5-budget-meal', 'abc')
    data.set('sanin27-v5-budget-rooms', '   ')
    data.set('sanin27-v5-budget-airfare', 'Infinity')
    const before = new Map(data)

    expect(storage.readChoice('theme', THEMES, 'auto')).toBe('auto')
    expect(storage.readChoice('prep-0', STATUSES, '尚未準備')).toBe('尚未準備')
    expect(storage.readFlag('large')).toBe(false)
    expect(storage.readNumberText('v5-budget-meal', '800')).toBe('800')
    expect(storage.readNumberText('v5-budget-rooms', '1')).toBe('1')
    expect(storage.readNumberText('v5-budget-airfare', '8962')).toBe('8962')
    expect(data).toEqual(before)
  })

  test('瀏覽器禁止儲存時改用記憶體，並回報失敗', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('SecurityError')
      },
      setItem: () => {
        throw new Error('SecurityError')
      },
    })

    expect(storage.readText('local-rentPhone')).toBe('')
    expect(storage.writeText('local-rentPhone', '000')).toBe(false)
    expect(storage.readText('local-rentPhone')).toBe('000')
  })

  test('空間已滿時讀到剛才的輸入，恢復後可正常儲存', () => {
    data.set('sanin27-prep-0', '準備中')
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementationOnce(() => {
      throw new Error('QuotaExceededError')
    })

    expect(storage.writeText('prep-0', '已完成')).toBe(false)
    expect(storage.readChoice('prep-0', STATUSES, '尚未準備')).toBe('已完成')
    expect(data.get('sanin27-prep-0')).toBe('準備中')

    expect(storage.writeText('prep-0', '不適用')).toBe(true)
    expect(setItem).toHaveBeenCalledTimes(2)
    expect(data.get('sanin27-prep-0')).toBe('不適用')
    expect(storage.readChoice('prep-0', STATUSES, '尚未準備')).toBe('不適用')
  })
})

test('FR-020 讀寫個人資料時沒有對外請求', () => {
  const request = vi.fn()
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) vi.stubGlobal(name, request)
  vi.stubGlobal('navigator', { sendBeacon: request })

  storage.writeText('local-rentPhone', '000-0000-0000')
  storage.writeText('local-currentPlace', '測試地址')
  storage.readText('local-rentPhone')

  expect(request).not.toHaveBeenCalled()
})
