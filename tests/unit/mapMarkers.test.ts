import { expect, test } from 'vitest'
import { placeMarkers } from '../../src/utils/mapMarkers.ts'

const options = { radius: 14, fontSize: 16, width: 360, height: 440 }

test('相距夠遠的站點維持原位，站名放在右側', () => {
  const [first, second] = placeMarkers([{ x: 60, y: 60, name: '松江城' }, { x: 60, y: 300, name: '松江市' }], options)
  expect(first).toEqual({ badge: { x: 60, y: 60 }, label: { x: 78, y: 60, anchor: 'start' } })
  expect(second.badge).toEqual({ x: 60, y: 300 })
})

test('太近或完全重疊的編號會推開到互不遮蓋', () => {
  const placed = placeMarkers(
    [{ x: 100, y: 100, name: '出雲大社' }, { x: 100, y: 100, name: '稲佐の浜' }, { x: 108, y: 104, name: '日御碕神社' }],
    options,
  )
  for (const [i, a] of placed.entries())
    for (const b of placed.slice(i + 1))
      expect(Math.hypot(a.badge.x - b.badge.x, a.badge.y - b.badge.y)).toBeGreaterThanOrEqual(28)
})

test('右側超出地圖時改放左側；都放不下時省略站名', () => {
  const [edge] = placeMarkers([{ x: 330, y: 100, name: '倉敷市' }], options)
  expect(edge.label?.anchor).toBe('end')
  const [narrow] = placeMarkers([{ x: 30, y: 30, name: '道の駅ゆうひパーク浜田' }], { ...options, width: 60, height: 60 })
  expect(narrow.label).toBeUndefined()
})

test('移動地圖只會平移編號', () => {
  const points = [{ x: 100, y: 100, name: 'A' }, { x: 110, y: 105, name: 'B' }]
  const before = placeMarkers(points, options)
  const after = placeMarkers(points.map((point) => ({ ...point, x: point.x + 50 })), options)
  after.forEach(({ badge }, i) => {
    expect(badge.x).toBeCloseTo(before[i].badge.x + 50)
    expect(badge.y).toBeCloseTo(before[i].badge.y)
  })
})
