import type { ReactNode } from 'react'

const LAND = 'var(--scene-land)'
const SEA = 'var(--scene-sea)'
const SUN = 'var(--scene-sun)'
const WHITE = 'var(--scene-white)'

/** 各主題圖的原點都在左下角，往上為負值。 */
export const motifs = {
  torii: (
    <>
      <path d="M0 4c4-22 14-30 24-46 8-14 26-18 38-10 14 8 18 20 28 28 8 8 12 16 14 28z" fill={LAND} />
      <path d="M38-50v-32M58-50v-32M32-81h32M36-73h24" stroke={LAND} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  lighthouse: (
    <>
      <path d="M-10 4c10-26 40-34 70-30 26 2 44 14 52 30z" fill={LAND} />
      <path d="M44-26l4-46h16l4 46z" fill={WHITE} />
      <path d="M46-46h20l1 10H45z" fill={SUN} />
      <path d="M47-72h18v-10H47zM44-84h24l-12-9z" fill={LAND} />
    </>
  ),
  boat: (
    <>
      <path d="M0-12h92l-12 20H14z" fill={WHITE} />
      <path d="M46-12v-44M20-12l26-44 26 44" stroke={WHITE} strokeWidth="3" fill="none" />
      {[33, 46, 59].map((x) => (
        <circle key={x} cx={x} cy="-24" r="5" fill={SUN} />
      ))}
    </>
  ),
  car: (
    <>
      <path d="M0 0c0-9 4-12 14-13l10-12h30l13 12c11 1 15 5 15 13z" fill={WHITE} />
      <path d="M20-13l7-8h11v8zM42-13v-8h10l8 8z" fill={SEA} />
      {[19, 64].map((x) => (
        <circle key={x} cx={x} cy="1" r="7" fill={SUN} stroke={WHITE} strokeWidth="3" />
      ))}
    </>
  ),
  bag: (
    <>
      <path d="M18-50v-14h22v14" fill="none" stroke={WHITE} strokeWidth="4" />
      <rect y="-50" width="58" height="50" rx="8" fill={SUN} />
      <path d="M14-50v50M44-50v50" stroke={WHITE} strokeWidth="4" />
      <rect x="66" y="-30" width="34" height="30" rx="6" fill={WHITE} />
    </>
  ),
} satisfies Record<string, ReactNode>

export type Motif = keyof typeof motifs
