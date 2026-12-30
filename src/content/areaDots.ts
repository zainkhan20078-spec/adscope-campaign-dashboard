// Stages for the maps whose plans can start in several cities (usMap.ts, canadaMap.ts).

/** [x, y, stage (0 the chosen cities, 1 rest of their states or provinces, 2 rest of the country), km] */
export type MapDot = readonly [number, number, 0 | 1 | 2, number]

/** [x, y, index into the map's state or province names, longitude, latitude] */
export type MapPlace = readonly [number, number, number, number, number]

export interface MapCity {
  readonly name: string
  /** The city's state or province. */
  readonly region: string
  readonly lon: number
  readonly lat: number
  /** Projected position, in map units. */
  readonly centre: { readonly x: number; readonly y: number }
}

export interface AreaData {
  readonly places: readonly MapPlace[]
  readonly regions: readonly string[]
  /** A city's cluster is the dots of its state or province within this distance. */
  readonly metroKm: number
  /** Regions drawn as insets, whose km is capped. */
  readonly insetRegions: readonly string[]
}

export interface Area {
  /** One per place, in the same order. km is the great-circle distance to the nearest chosen city. */
  dots: MapDot[]
  /** The chosen cities, to ring each one. */
  centres: { x: number; y: number }[]
  /** Per stage, the farthest any dot up to that stage is from its nearest chosen city, in map units and in km. */
  reach: [number, number, number]
  reachKm: [number, number, number]
}

function kmBetween(lonA: number, latA: number, lonB: number, latB: number): number {
  const rad = Math.PI / 180
  const h =
    Math.sin(((latB - latA) * rad) / 2) ** 2 +
    Math.cos(latA * rad) * Math.cos(latB * rad) * Math.sin(((lonB - lonA) * rad) / 2) ** 2
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)))
}

/**
 * The map as seen from the chosen cities. With none chosen every dot is stage 2 and km and reach are 0.
 * Inset dots are capped at the farthest mainland km, so a reveal staggered by km does not wait for them.
 */
export function areaFor(data: AreaData, cities: readonly MapCity[]): Area {
  const chosen = [...new Set(cities)]
  const homes = new Set(chosen.map((city) => city.region))
  const inset = data.places.map((place) => data.insetRegions.includes(data.regions[place[2]]!))
  const nearest = data.places.map(([x, y, , lon, lat]) =>
    chosen.length
      ? {
          km: Math.min(...chosen.map((city) => kmBetween(city.lon, city.lat, lon, lat))),
          far: Math.min(...chosen.map((city) => Math.hypot(x - city.centre.x, y - city.centre.y))),
        }
      : { km: 0, far: 0 },
  )
  const cap = nearest.reduce((max, n, i) => (inset[i] ? max : Math.max(max, n.km)), 0)
  const dots: MapDot[] = data.places.map(([x, y, index, lon, lat], i) => {
    const region = data.regions[index]!
    const inCluster = chosen.some(
      (city) => city.region === region && kmBetween(city.lon, city.lat, lon, lat) <= data.metroKm,
    )
    return [x, y, inCluster ? 0 : homes.has(region) ? 1 : 2, Math.min(nearest[i]!.km, cap)]
  })
  const most = (stage: number, value: (i: number) => number) =>
    Math.ceil(dots.reduce((max, dot, i) => (dot[2] <= stage ? Math.max(max, value(i)) : max), 0))
  const perStage = (value: (i: number) => number): [number, number, number] => [
    most(0, value),
    most(1, value),
    most(2, value),
  ]
  return {
    dots,
    centres: chosen.map((city) => city.centre),
    reach: perStage((i) => nearest[i]!.far),
    reachKm: perStage((i) => dots[i]![3]),
  }
}
