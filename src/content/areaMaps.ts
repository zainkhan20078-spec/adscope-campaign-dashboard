import { canadaArea, canadaMap, type CanadaCityId } from './canadaMap.ts'
import type { MarketId } from './markets/types.ts'
import { spainDots, spainMap } from './spainMap.ts'
import { ukDots, ukMap } from './ukMap.ts'
import { usArea, usMap, type UsCityId } from './usMap.ts'

interface Frame {
  x: number
  y: number
  width: number
  height: number
}

export interface AreaDrawing {
  width: number
  height: number
  spacing: number
  /** [x, y, stage, km from the nearest start centre] */
  dots: readonly (readonly [number, number, 0 | 1 | 2, number])[]
  /** One per start city, to ring at the first stage. */
  centres: readonly { x: number; y: number }[]
  /** Per stage, in map units and in km. */
  reach: readonly number[]
  reachKm: readonly number[]
  insets: readonly Frame[]
}

const size = ({ width, height, spacing }: { width: number; height: number; spacing: number }) => ({ width, height, spacing })

/** The dot map of a market as seen from a plan's start cities. */
export function areaDrawing(market: MarketId, cities: readonly string[]): AreaDrawing {
  switch (market) {
    case 'uk':
      // The South East ring reaches just past the east coast, hence the extra width.
      return { ...size(ukMap), width: ukMap.width + 16, dots: ukDots, centres: [ukMap.london], reach: ukMap.reach, reachKm: ukMap.reachKm, insets: [] }
    case 'es':
      return { ...size(spainMap), dots: spainDots, centres: [spainMap.madrid], reach: spainMap.reach, reachKm: spainMap.reachKm, insets: [spainMap.inset] }
    case 'us':
      return { ...size(usMap), ...usArea(cities as UsCityId[]), insets: usMap.insets }
    case 'ca':
      // Toronto's ring reaches below the southern edge, and Halifax's near the eastern one.
      return { ...size(canadaMap), height: canadaMap.height + 24, ...canadaArea(cities as CanadaCityId[]), insets: canadaMap.insets }
  }
}
