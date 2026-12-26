export interface Point {
  x: number
  y: number
}

export interface MarkerInput extends Point {
  name: string
}

export interface PlacedMarker {
  /** 編號圓圈的中心；與站點太近的其他圓圈會互相推開 */
  badge: Point
  /** 站名位置；放不下時省略，站點清單仍有完整名稱 */
  label?: Point & { anchor: 'start' | 'middle' | 'end' }
}

interface Options {
  radius: number
  fontSize: number
  width: number
  height: number
}

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

const GAP = 4
const ROUNDS = 60

/** 把重疊的圓圈推開。結果只與相對位置有關，移動地圖時不會跳動。 */
function spread(points: readonly Point[], distance: number): Point[] {
  const badges = points.map(({ x, y }) => ({ x, y }))
  for (let round = 0; round < ROUNDS; round++) {
    let moved = false
    for (let i = 0; i < badges.length; i++)
      for (let j = i + 1; j < badges.length; j++) {
        const [a, b] = [badges[i], badges[j]]
        const [dx, dy] = [b.x - a.x, b.y - a.y]
        const length = Math.hypot(dx, dy)
        if (length >= distance - 0.01) continue
        const push = (distance - length) / 2
        // 完全重疊時沒有方向，往左右推開
        const [ux, uy] = length ? [dx / length, dy / length] : [1, 0]
        a.x -= ux * push
        a.y -= uy * push
        b.x += ux * push
        b.y += uy * push
        moved = true
      }
    if (!moved) break
  }
  return badges
}

/** 估計文字寬度：中日文為一個字寬，其他約 0.6 */
function textWidth(text: string, fontSize: number) {
  return [...text].reduce((sum, char) => sum + (char > '\u2e7f' ? 1 : 0.6), 0) * fontSize
}

const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

/** 安排編號與站名，互不重疊。 */
export function placeMarkers(points: readonly MarkerInput[], { radius, fontSize, width, height }: Options): PlacedMarker[] {
  const badges = spread(points, radius * 2 + GAP)
  const taken: Box[] = badges.map(({ x, y }) => ({
    left: x - radius,
    right: x + radius,
    top: y - radius,
    bottom: y + radius,
  }))

  return badges.map((badge, index) => {
    const wide = textWidth(points[index].name, fontSize)
    const half = fontSize * 0.65
    const side = radius + GAP
    const candidates = [
      { x: badge.x + side, y: badge.y, anchor: 'start', left: badge.x + side },
      { x: badge.x - side, y: badge.y, anchor: 'end', left: badge.x - side - wide },
      { x: badge.x, y: badge.y + side + half, anchor: 'middle', left: badge.x - wide / 2 },
      { x: badge.x, y: badge.y - side - half, anchor: 'middle', left: badge.x - wide / 2 },
    ] as const

    for (const { x, y, anchor, left } of candidates) {
      const box = { left, right: left + wide, top: y - half, bottom: y + half }
      if (box.left < 0 || box.right > width || box.top < 0 || box.bottom > height) continue
      if (taken.some((other) => overlaps(box, other))) continue
      taken.push(box)
      return { badge, label: { x, y, anchor } }
    }
    return { badge }
  })
}
