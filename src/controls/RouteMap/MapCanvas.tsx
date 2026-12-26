import { useEffect, useRef, useState } from 'react'
import * as maplibre from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Protocol } from 'pmtiles'
import { Map, type MapRef } from 'react-map-gl/maplibre'
import { placeMarkers } from '../../utils/mapMarkers.ts'
import { IconButton } from '../Button/Button.tsx'
import { Icon } from '../Icon/Icon.tsx'
import { mapStyle } from './mapStyle.ts'
import styles from './RouteMap.module.css'

maplibre.setWorkerUrl(workerUrl)

const RADIUS = 14

const LOCALE = {
  'Map.Title': '路線地圖。方向鍵移動，加號與減號縮放',
  'CooperativeGesturesHandler.WindowsHelpText': '按住 Ctrl 並捲動滾輪可縮放地圖',
  'CooperativeGesturesHandler.MacHelpText': '按住 ⌘ 並捲動可縮放地圖',
  'CooperativeGesturesHandler.MobileHelpText': '用兩指移動地圖',
}

export interface MapStop {
  name: string
  lng: number
  lat: number
}

export interface MapCanvasProps {
  /** 依序經過的站點 */
  stops: readonly MapStop[]
  /** 地圖檔網址 */
  url: string
  /** 地圖範圍：西、南、東、北 */
  bounds: readonly [number, number, number, number]
  onError: () => void
}

/** 深淺色記在根元素，自動模式也會隨裝置改變 */
function useThemeName() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(document.documentElement.dataset.theme))
    observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  return theme
}

/** 同一地點經過兩次時合併為一個標示，例如「1・4」 */
function groupStops(stops: readonly MapStop[]) {
  const groups: (MapStop & { order: string })[] = []
  stops.forEach((stop, index) => {
    const same = groups.find(({ name }) => name === stop.name)
    if (same) same.order += `・${index + 1}`
    else groups.push({ ...stop, order: String(index + 1) })
  })
  return groups
}

function stopBounds(stops: readonly MapStop[]): [number, number, number, number] {
  const lngs = stops.map(({ lng }) => lng)
  const lats = stops.map(({ lat }) => lat)
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)]
}

const FIT = { padding: 36, maxZoom: 12 }

/** 可移動的範圍在南北各多留 0.6 度，直式的手機畫面才縮得到能看見當天全部站點 */
const LAT_MARGIN = 0.6

/** 地圖本體。含地圖程式，只能由 RouteMap 延後載入。 */
export default function MapCanvas({ stops, url, bounds, onError }: MapCanvasProps) {
  const theme = useThemeName()
  const [west, south, east, north] = bounds
  const [map, setMap] = useState<MapRef | null>(null)
  const [style, setStyle] = useState(() => {
    // 讀取失敗的結果會留在 Protocol 裡，重新載入地圖時須換一個新的
    maplibre.addProtocol('pmtiles', new Protocol().tile)
    return { theme, value: mapStyle(url) }
  })
  const [frame, setFrame] = useState(0)
  const shown = useRef(stops)

  if (style.theme !== theme) setStyle({ theme, value: mapStyle(url) })

  useEffect(() => {
    if (!map || shown.current === stops) return
    shown.current = stops
    map.fitBounds(stopBounds(stops), FIT)
  }, [map, stops])

  const redraw = () => setFrame((count) => count + 1)

  return (
    <>
      <Map
        ref={setMap}
        mapLib={maplibre}
        mapStyle={style.value}
        initialViewState={{ bounds: stopBounds(stops), fitBoundsOptions: FIT }}
        maxBounds={[west, south - LAT_MARGIN, east, north + LAT_MARGIN]}
        maxZoom={14}
        attributionControl={false}
        cooperativeGestures
        dragRotate={false}
        pitchWithRotate={false}
        touchPitch={false}
        locale={LOCALE}
        onLoad={(event) => {
          event.target.touchZoomRotate.disableRotation()
          event.target.keyboard.disableRotation()
          redraw()
        }}
        onMove={redraw}
        onResize={redraw}
        onError={onError}
      >
        {map && <Stops map={map} stops={stops} frame={frame} />}
      </Map>
      <div className={styles.zoom}>
        <IconButton label="放大地圖" onClick={() => map?.zoomIn()}>
          <Icon name="plus" />
        </IconButton>
        <IconButton label="縮小地圖" onClick={() => map?.zoomOut()}>
          <Icon name="minus" />
        </IconButton>
      </div>
    </>
  )
}

interface StopsProps {
  map: MapRef
  stops: readonly MapStop[]
  /** 位置取自地圖目前的狀態；每次移動都換一個值，才會重新計算 */
  frame: number
}

/** 站點、順序與連線。站名與順序在地圖旁的清單可報讀，這裡不重複。 */
function Stops({ map, stops, frame }: StopsProps) {
  'use no memo'

  const { clientWidth: width, clientHeight: height } = map.getContainer()
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
  const groups = groupStops(stops)
  const points = groups.map(({ name, lng, lat }) => ({ name, ...toPoint(map, lng, lat) }))
  const placed = placeMarkers(points, { radius: RADIUS, fontSize: rem, width, height })
  const line = stops.map(({ lng, lat }) => toPoint(map, lng, lat)).map(({ x, y }) => `${x},${y}`)

  return (
    <svg data-frame={frame} className={styles.stops} width={width} height={height} aria-hidden="true">
      <polyline points={line.join(' ')} className={styles.line} />
      {placed.map(({ badge }, i) => (
        <g key={i}>
          <line x1={points[i].x} y1={points[i].y} x2={badge.x} y2={badge.y} className={styles.leader} />
          <circle data-stop={groups[i].name} cx={points[i].x} cy={points[i].y} r="5" className={styles.dot} />
        </g>
      ))}
      {placed.map(({ badge, label }, i) => (
        <g key={i}>
          <circle cx={badge.x} cy={badge.y} r={RADIUS} className={styles.badge} />
          <text x={badge.x} y={badge.y} className={groups[i].order.length > 1 ? styles.orders : styles.order}>
            {groups[i].order}
          </text>
          {label && (
            <text x={label.x} y={label.y} textAnchor={label.anchor} lang="ja" className={styles.name}>
              {groups[i].name}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

function toPoint(map: MapRef, lng: number, lat: number) {
  const { x, y } = map.project([lng, lat])
  return { x, y }
}
