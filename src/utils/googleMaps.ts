/** Google 地圖的開車導航，依序經過所有站點。 */
export function navigationUrl(stops: readonly string[]) {
  const places = stops.map((stop) => `${stop} 日本`)
  const params = new URLSearchParams({ api: '1', origin: places[0], destination: places.at(-1)! })
  if (places.length > 2) params.set('waypoints', places.slice(1, -1).join('|'))
  params.set('travelmode', 'driving')
  return `https://www.google.com/maps/dir/?${params}`
}

/** Google 地圖的地點搜尋，可查看位置與評論。 */
export function placeUrl(query: string) {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query })}`
}
