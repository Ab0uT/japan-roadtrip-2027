import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { DAYS } from '../../src/data/itinerary.ts'
import { MAP_BOUNDS, STOP_LOCATIONS } from '../../src/data/stopLocations.ts'

const read = (name: string) => readFileSync(new URL(`../../public/map/${name}`, import.meta.url))
const map = read('route.pmtiles')
const stops = new Set(Object.values(DAYS).flatMap((days) => days.flatMap((day) => day.stops)))

// PMTiles 第 3 版的檔頭，經緯度以千萬分之一度儲存
const degree = (offset: number) => map.readInt32LE(offset) / 1e7
const bounds = { west: degree(102), south: degree(106), east: degree(110), north: degree(114) }

describe('map-data', () => {
  test('地圖檔格式正確，不超過 15 MB', () => {
    expect(map.toString('latin1', 0, 7)).toBe('PMTiles')
    expect(map[7]).toBe(3)
    expect(map[101]).toBe(11)
    expect(Object.values(bounds)).toEqual([...MAP_BOUNDS])
    expect(map.length).toBeLessThanOrEqual(15_000_000)
  })

  test('A、B 每一天的站點都有座標與來源，且都在地圖範圍內', () => {
    expect(Object.keys(STOP_LOCATIONS).toSorted()).toEqual([...stops].toSorted())
    for (const [name, { lng, lat, osm }] of Object.entries(STOP_LOCATIONS)) {
      expect(lng > bounds.west && lng < bounds.east && lat > bounds.south && lat < bounds.north, name).toBe(true)
      expect(osm, name).toMatch(/^(node|way|relation)\/\d+$/)
    }
  })

  test('資料授權已記錄，說明對應目前的檔案', () => {
    const notice = read('NOTICE.txt').toString('utf8')
    expect(notice).toContain('© OpenStreetMap contributors')
    expect(notice).toContain('Open Database License')
    expect(notice).toContain(createHash('sha256').update(map).digest('hex'))
  })
})
