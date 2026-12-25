import type { ReactNode } from 'react'
import { motifs, type Motif } from './motifs.tsx'
import styles from './Scene.module.css'

/** 以下高度都是「距離底部多少」，畫面變高時只會多出天空。 */
interface Layout {
  /** 海平線 */
  horizon: number
  /** 前景岸邊 */
  shore: number
  sunRadius: number
  sunX: string
  /** 月亮中心 */
  moon: number
  /** 星星位置：[水平百分比, 距離底部] */
  stars: readonly (readonly [number, number])[]
}

interface Placed {
  motif: Motif
  /** 主題圖底部距離畫面底部多少 */
  bottom: number
  x?: string
  offset?: number
  scale?: number
  /** 畫在岸邊之前，例如停在路上的車 */
  front?: boolean
}

const CHAPTER: Layout = {
  horizon: 62,
  shore: 18,
  sunRadius: 34,
  sunX: '77%',
  moon: 101,
  stars: [
    [43, 118],
    [52, 100],
    [60, 119],
    [66, 94],
    [92, 110],
  ],
}

/** 章節頂端的主題圖。島嶼立在海平線上，船在海面，車與行李在前景。 */
const CHAPTER_MOTIFS: Record<Motif, Placed & { horizon?: number }> = {
  torii: { motif: 'torii', offset: 24, bottom: 48, scale: 0.82, horizon: 48 },
  lighthouse: { motif: 'lighthouse', offset: 28, bottom: 48, scale: 0.8, horizon: 48 },
  boat: { motif: 'boat', offset: 36, bottom: 40 },
  car: { motif: 'car', offset: 34, bottom: 12, front: true },
  bag: { motif: 'bag', offset: 28, bottom: 14, front: true },
}

const HERO: Layout = {
  horizon: 132,
  shore: 74,
  sunRadius: 52,
  sunX: '73%',
  moon: 220,
  stars: [
    [48, 320],
    [55, 346],
    [64, 266],
    [86, 212],
    [93, 304],
  ],
}

const HERO_WIDE: Layout = {
  horizon: 158,
  shore: 88,
  sunRadius: 96,
  sunX: '78%',
  moon: 321,
  stars: [
    [30, 384],
    [48, 383],
    [55, 416],
    [64, 319],
    [70, 383],
    [93, 364],
  ],
}

function Drawing({ layout, items, className }: { layout: Layout; items: readonly Placed[]; className?: string }) {
  const { horizon, shore, sunRadius: r, sunX, moon, stars } = layout
  const place = ({ motif, x = '0', offset = 0, bottom, scale = 1 }: Placed): ReactNode => (
    <svg key={motif} x={x} overflow="visible">
      <g data-part={motif} transform={`translate(${offset} ${-bottom}) scale(${scale})`}>
        {motifs[motif]}
      </g>
    </svg>
  )

  return (
    <svg className={className ? `${styles.drawing} ${className}` : styles.drawing} aria-hidden="true">
      <rect width="100%" height="100%" fill="var(--scene-sky)" />
      {/* 原點移到底部；百分比寬度與水平位置仍以整個畫面計算 */}
      <svg y="100%" overflow="visible">
        <rect y={-horizon - r * 1.15} width="100%" height={r * 1.15} fill="var(--scene-sky-low)" />
        <g className={styles.night} fill="var(--scene-ink)">
          {stars.map(([x, bottom]) => (
            <circle key={x} cx={`${x}%`} cy={-bottom} r="1.6" />
          ))}
        </g>
        <svg x={sunX} overflow="visible">
          <circle className={styles.day} data-part="sun" cy={-horizon - 2} r={r} fill="var(--scene-sun)" />
          <circle className={styles.night} data-part="moon" cy={-moon} r={r * 0.6} fill="var(--scene-sun)" />
        </svg>
        <rect data-part="sea" y={-horizon} width="100%" height={horizon} fill="var(--scene-sea)" />
        <svg x={sunX} overflow="visible">
          <path
            transform={`translate(0 ${-horizon}) scale(${r})`}
            d="M-.46 .23h.92M-.7 .5h1.4M-.35 .77h.7"
            stroke="var(--scene-glow)"
            strokeWidth={Math.max(3 / r, 0.1)}
            strokeLinecap="round"
          />
        </svg>
        {items.filter((item) => !item.front).map(place)}
        {/* 只有岸邊的起伏會隨寬度拉長 */}
        <svg y={-shore - 10} width="100%" height={shore + 10} viewBox={`0 0 100 ${shore + 10}`} preserveAspectRatio="none">
          <path d={`M0 10c15-14 31 12 50 0s33-12 50 0v${shore}H0z`} fill="var(--scene-land)" />
        </svg>
        {items.filter((item) => item.front).map(place)}
      </svg>
    </svg>
  )
}

/** 章節卡片頂端的插畫，純裝飾。 */
export function ChapterScene({ motif }: { motif: Motif }) {
  const { horizon = CHAPTER.horizon, ...item } = CHAPTER_MOTIFS[motif]
  return (
    <div className={styles.chapter}>
      <Drawing layout={{ ...CHAPTER, horizon }} items={[item]} />
    </div>
  )
}

/** 頁首插畫，鋪滿外層容器；外層需設定 `position: relative`。 */
export function HeroScene() {
  return (
    <div className={styles.hero}>
      <Drawing
        className={styles.narrow}
        layout={HERO}
        items={[{ motif: 'torii', offset: 28, bottom: HERO.horizon }]}
      />
      <Drawing
        className={styles.wide}
        layout={HERO_WIDE}
        items={[
          { motif: 'torii', x: '46%', bottom: HERO_WIDE.horizon, scale: 1.55 },
          { motif: 'lighthouse', x: '100%', offset: -150, bottom: HERO_WIDE.horizon - 8 },
        ]}
      />
    </div>
  )
}
