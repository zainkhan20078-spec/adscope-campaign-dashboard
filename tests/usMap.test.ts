import assert from 'node:assert/strict'
import { test } from 'node:test'
import { usArea, usMap, usPlaces, usStates, type UsCityId } from '../src/content/usMap.ts'

const ids = Object.keys(usMap.cities) as UsCityId[]
const region = (i: number): string => usStates[usPlaces[i]![2]]!

function km(lonA: number, latA: number, lonB: number, latB: number) {
  const rad = Math.PI / 180
  const h =
    Math.sin(((latB - latA) * rad) / 2) ** 2 +
    Math.cos(latA * rad) * Math.cos(latB * rad) * Math.sin(((lonB - lonA) * rad) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** Checks one choice of cities against the rules for stages, km, centres and reach. */
function check(chosen: UsCityId[]) {
  const area = usArea(chosen)
  const cities = chosen.map((id) => usMap.cities[id])
  const homes = new Set<string>(cities.map((city) => city.region))
  assert.equal(area.dots.length, usPlaces.length)
  assert.deepEqual(area.centres, cities.map((city) => city.centre))

  area.dots.forEach(([x, y, stage, distance], i) => {
    const [px, py, , lon, lat] = usPlaces[i]!
    assert.deepEqual([x, y], [px, py])
    const clustered = cities.some((c) => c.region === region(i) && km(c.lon, c.lat, lon, lat) <= usMap.metroKm + 0.5)
    assert.equal(stage, clustered ? 0 : homes.has(region(i)) ? 1 : 2)
    const nearest = cities.length ? Math.round(Math.min(...cities.map((c) => km(c.lon, c.lat, lon, lat)))) : 0
    if ((usMap.insets as readonly Record<string, unknown>[]).some((inset) => inset['state'] === region(i))) assert.ok(distance <= nearest)
    else assert.equal(distance, nearest)
  })

  for (const stage of [0, 1, 2]) {
    const upTo = area.dots.filter((dot) => dot[2] <= stage)
    const far = upTo.map(([x, y]) =>
      cities.length ? Math.min(...cities.map((c) => Math.hypot(x - c.centre.x, y - c.centre.y))) : 0,
    )
    assert.equal(area.reach[stage], Math.ceil(Math.max(0, ...far)))
    assert.equal(area.reachKm[stage], Math.max(0, ...upTo.map((dot) => dot[3])))
  }
  return area
}

test('all 12 cities together', () => {
  assert.equal(ids.length, 12)
  const area = check(ids)
  for (const stage of [0, 1, 2]) assert.ok(area.dots.some((dot) => dot[2] === stage))
})

test('two cities in one state share it', () => {
  const pair = check(['los-angeles', 'san-diego'])
  const singles = (['los-angeles', 'san-diego'] as UsCityId[]).map((id) => usArea([id]))
  pair.dots.forEach((dot, i) => assert.equal(dot[2], Math.min(...singles.map((s) => s.dots[i]![2]))))
})

test('each city alone has all three stages and a cluster in its own state', () => {
  for (const id of ids) {
    const area = check([id])
    const home = usMap.cities[id].region
    for (const stage of [0, 1, 2]) assert.ok(area.dots.some((dot) => dot[2] === stage), `${id} stage ${stage}`)
    assert.ok(area.dots.filter((dot) => dot[2] === 0).length >= 3, id)
    area.dots.forEach((dot, i) => assert.equal(dot[2] < 2, region(i) === home, id))
  }
})

test('no city leaves every dot in the last stage', () => {
  const area = check([])
  assert.ok(area.dots.every((dot) => dot[2] === 2 && dot[3] === 0))
  assert.deepEqual(area.reach, [0, 0, 0])
})

const CITIES: readonly (readonly [region: string, name: string, lon: number, lat: number])[] = [
  ['Alabama', 'Montgomery', -86.3, 32.37],
  ['Alaska', 'Fairbanks', -147.72, 64.84],
  ['Arizona', 'Tucson', -110.93, 32.22],
  ['Arkansas', 'Little Rock', -92.29, 34.75],
  ['California', 'Fresno', -119.79, 36.74],
  ['California', 'Sacramento', -121.49, 38.58],
  ['Colorado', 'Denver', -104.99, 39.74],
  ['Florida', 'Orlando', -81.38, 28.54],
  ['Georgia', 'Macon', -83.63, 32.84],
  ['Hawaii', 'Hilo', -155.09, 19.71],
  ['Idaho', 'Boise', -116.2, 43.62],
  ['Illinois', 'Springfield', -89.65, 39.8],
  ['Indiana', 'Indianapolis', -86.16, 39.77],
  ['Iowa', 'Des Moines', -93.62, 41.59],
  ['Kansas', 'Wichita', -97.34, 37.69],
  ['Kentucky', 'Lexington', -84.5, 38.04],
  ['Louisiana', 'Alexandria', -92.45, 31.31],
  ['Maine', 'Bangor', -68.77, 44.8],
  ['Michigan', 'Lansing', -84.56, 42.73],
  ['Minnesota', 'St Cloud', -94.16, 45.56],
  ['Mississippi', 'Jackson', -90.18, 32.3],
  ['Missouri', 'Jefferson City', -92.17, 38.58],
  ['Montana', 'Great Falls', -111.3, 47.5],
  ['Nebraska', 'Kearney', -99.08, 40.7],
  ['Nevada', 'Elko', -115.76, 40.83],
  ['New Mexico', 'Albuquerque', -106.65, 35.08],
  ['New York', 'Syracuse', -76.15, 43.05],
  ['North Carolina', 'Raleigh', -78.64, 35.78],
  ['North Dakota', 'Bismarck', -100.78, 46.81],
  ['Ohio', 'Columbus', -83, 39.96],
  ['Oklahoma', 'Oklahoma City', -97.52, 35.47],
  ['Oregon', 'Bend', -121.31, 44.06],
  ['Pennsylvania', 'State College', -77.86, 40.79],
  ['South Carolina', 'Columbia', -81.03, 34],
  ['South Dakota', 'Pierre', -100.35, 44.37],
  ['Tennessee', 'Nashville', -86.78, 36.16],
  ['Texas', 'Austin', -97.74, 30.27],
  ['Texas', 'Lubbock', -101.86, 33.58],
  ['Texas', 'Midland', -102.08, 32],
  ['Utah', 'Provo', -111.66, 40.23],
  ['Virginia', 'Richmond', -77.44, 37.54],
  ['Washington', 'Yakima', -120.51, 46.6],
  ['West Virginia', 'Charleston', -81.63, 38.35],
  ['Wisconsin', 'Wausau', -89.63, 44.96],
  ['Wyoming', 'Casper', -106.31, 42.85],
]

test('named cities fall in the right state', () => {
  assert.ok(CITIES.length >= 40)
  for (const [expected, name, lon, lat] of CITIES) {
    const distances = usPlaces.map((place) => km(place[3], place[4], lon, lat))
    const nearest = distances.indexOf(Math.min(...distances))
    assert.ok(distances[nearest]! < 120, `${name} has no dot nearby`)
    assert.equal(region(nearest), expected, name)
  }
})

test('all 50 states and DC have a dot, and dots do not overlap', () => {
  assert.equal(new Set<string>(usStates).size, 51)
  assert.equal(new Set(usPlaces.map((place) => place[2])).size, 51)
  assert.ok(usStates.includes('District of Columbia'))
  usPlaces.forEach(([x, y], i) => {
    for (const [ox, oy] of usPlaces.slice(i + 1)) assert.ok(Math.hypot(x - ox, y - oy) > usMap.spacing * 0.68)
  })
})

test('only Alaska and Hawaii sit inside the inset frames', () => {
  usPlaces.forEach(([x, y], i) => {
    const inset = usMap.insets.find((f) => x >= f.x && x <= f.x + f.width && y >= f.y && y <= f.y + f.height)
    assert.equal(inset?.state, ['Alaska', 'Hawaii'].find((name) => name === region(i)))
  })
})
