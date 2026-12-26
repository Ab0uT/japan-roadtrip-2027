import { layers, LIGHT } from '@protomaps/basemaps'
import type { LayerSpecification, StyleSpecification } from 'maplibre-gl'

const SOURCE = 'basemap'

/** 只保留辨認位置需要的圖層，站名另外標示 */
const VISIBLE = new Set(['background', 'earth', 'water', 'roads_major', 'roads_highway', 'water_label_ocean', 'water_label_lakes'])

/** 目前深淺色的夕照配色。不提供字型網址，文字由裝置的字型繪製，離線也能顯示。 */
export function mapStyle(url: string): StyleSpecification {
  const css = getComputedStyle(document.documentElement)
  const color = (name: string) => css.getPropertyValue(name).trim()
  const [sea, land, edge, halo, ink] = ['--map-sea', '--map-land', '--map-edge', '--map-halo', '--color-ink'].map(color)

  const base = layers(
    SOURCE,
    { ...LIGHT, background: sea, earth: land, water: sea, major: edge, highway: edge, ocean_label: ink },
    { lang: 'ja' },
  ) as LayerSpecification[]

  const styled = base
    .filter(({ id }) => VISIBLE.has(id))
    .flatMap((layer): LayerSpecification[] => {
      if (layer.id === 'water')
        return [layer, { id: 'coast', type: 'line', source: SOURCE, 'source-layer': 'earth', filter: ['==', '$type', 'Polygon'], paint: { 'line-color': edge, 'line-width': 1.5 } }]
      if (layer.type === 'symbol')
        return [{ ...layer, paint: { ...layer.paint, 'text-color': ink, 'text-halo-color': halo, 'text-halo-width': 1 } }]
      return [layer]
    })

  return { version: 8, sources: { [SOURCE]: { type: 'vector', url: `pmtiles://${url}` } }, layers: styled }
}
