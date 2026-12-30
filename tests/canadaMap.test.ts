import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { canadaArea, canadaMap, canadaPlaces, canadaProvinces, type CanadaCityId } from '../src/content/canadaMap.ts'

const ids = Object.keys(canadaMap.cities) as CanadaCityId[]
const region = (i: number): string => canadaProvinces[canadaPlaces[i]![2]]!

function km(lonA: number, latA: number, lonB: number, latB: number) {
  const rad = Math.PI / 180
  const h =
    Math.sin(((latB - latA) * rad) / 2) ** 2 +
    Math.cos(latA * rad) * Math.cos(latB * rad) * Math.sin(((lonB - lonA) * rad) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** Checks one choice of cities against the rules for stages, km, centres and reach. */
function check(chosen: CanadaCityId[]) {
  const area = canadaArea(chosen)
  const cities = chosen.map((id) => canadaMap.cities[id])
  const homes = new Set<string>(cities.map((city) => city.region))
  assert.equal(area.dots.length, canadaPlaces.length)
  assert.deepEqual(area.centres, cities.map((city) => city.centre))

  area.dots.forEach(([x, y, stage, distance], i) => {
    const [px, py, , lon, lat] = canadaPlaces[i]!
    assert.deepEqual([x, y], [px, py])
    const clustered = cities.some((c) => c.region === region(i) && km(c.lon, c.lat, lon, lat) <= canadaMap.metroKm + 0.5)
    assert.equal(stage, clustered ? 0 : homes.has(region(i)) ? 1 : 2)
    const nearest = cities.length ? Math.round(Math.min(...cities.map((c) => km(c.lon, c.lat, lon, lat)))) : 0
    if ((canadaMap.insets as readonly Record<string, unknown>[]).some((inset) => inset['province'] === region(i))) assert.ok(distance <= nearest)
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

test('all 10 cities together', () => {
  assert.equal(ids.length, 10)
  const area = check(ids)
  for (const stage of [0, 1, 2]) assert.ok(area.dots.some((dot) => dot[2] === stage))
})

test('two cities in one province share it', () => {
  const pair = check(['calgary', 'edmonton'])
  const singles = (['calgary', 'edmonton'] as CanadaCityId[]).map((id) => canadaArea([id]))
  pair.dots.forEach((dot, i) => assert.equal(dot[2], Math.min(...singles.map((s) => s.dots[i]![2]))))
})

test('each city alone has all three stages and a cluster in its own province', () => {
  for (const id of ids) {
    const area = check([id])
    const home = canadaMap.cities[id].region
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
  ['Alberta', 'Red Deer', -113.81, 52.27],
  ['Alberta', 'Grande Prairie', -118.8, 55.17],
  ['Alberta', 'Fort McMurray', -111.38, 56.73],
  ['Alberta', 'Medicine Hat', -111.2, 50.3],
  ['British Columbia', 'Kamloops', -120.33, 50.67],
  ['British Columbia', 'Prince George', -122.75, 53.92],
  ['British Columbia', 'Fort St John', -121, 56.25],
  ['British Columbia', 'Smithers', -127.17, 54.78],
  ['Manitoba', 'Brandon', -99.95, 49.85],
  ['Manitoba', 'Thompson', -97.86, 55.74],
  ['Manitoba', 'Dauphin', -100.05, 51.15],
  ['New Brunswick', 'Fredericton', -66.64, 45.96],
  ['New Brunswick', 'Miramichi', -65.5, 47.03],
  ['Newfoundland and Labrador', 'Gander', -54.61, 48.95],
  ['Newfoundland and Labrador', 'Goose Bay', -60.33, 53.3],
  ['Northwest Territories', 'Yellowknife', -114.37, 62.45],
  ['Northwest Territories', 'Norman Wells', -126.83, 65.28],
  ['Nova Scotia', 'Truro', -63.28, 45.36],
  ['Nunavut', 'Iqaluit', -68.52, 63.75],
  ['Nunavut', 'Rankin Inlet', -92.09, 62.81],
  ['Nunavut', 'Cambridge Bay', -105.06, 69.12],
  ['Ontario', 'Sudbury', -80.99, 46.49],
  ['Ontario', 'Thunder Bay', -89.25, 48.38],
  ['Ontario', 'Timmins', -81.33, 48.48],
  ['Ontario', 'London', -81.25, 42.98],
  ['Prince Edward Island', 'Charlottetown', -63.13, 46.24],
  ['Quebec', 'Val-d’Or', -77.8, 48.1],
  ['Quebec', 'Saguenay', -71.07, 48.43],
  ['Quebec', 'Sept-Iles', -66.38, 50.2],
  ['Quebec', 'Chibougamau', -74.37, 49.91],
  ['Saskatchewan', 'Regina', -104.62, 50.45],
  ['Saskatchewan', 'Saskatoon', -106.67, 52.13],
  ['Saskatchewan', 'Prince Albert', -105.75, 53.2],
  ['Yukon', 'Whitehorse', -135.06, 60.72],
  ['Yukon', 'Dawson', -139.43, 64.06],
]

test('named cities fall in the right province', () => {
  assert.ok(CITIES.length >= 30)
  for (const [expected, name, lon, lat] of CITIES) {
    const distances = canadaPlaces.map((place) => km(place[3], place[4], lon, lat))
    const nearest = distances.indexOf(Math.min(...distances))
    assert.ok(distances[nearest]! < 120, `${name} has no dot nearby`)
    assert.equal(region(nearest), expected, name)
  }
})

test('all 10 provinces and 3 territories have a dot, and dots do not overlap', () => {
  assert.equal(new Set<string>(canadaProvinces).size, 13)
  assert.equal(new Set(canadaPlaces.map((place) => place[2])).size, 13)
  canadaPlaces.forEach(([x, y], i) => {
    for (const [ox, oy] of canadaPlaces.slice(i + 1)) assert.ok(Math.hypot(x - ox, y - oy) > canadaMap.spacing * 0.68)
  })
})

test('Ottawa stays in Ontario, and Toronto and Hamilton each have dots of their own', () => {
  canadaArea(['ottawa']).dots.forEach((dot, i) => dot[2] === 0 && assert.equal(region(i), 'Ontario'))
  const toronto = canadaArea(['toronto']).dots.map((dot) => dot[2] === 0)
  const hamilton = canadaArea(['hamilton']).dots.map((dot) => dot[2] === 0)
  assert.ok(toronto.some((lit, i) => lit && !hamilton[i]))
  assert.ok(hamilton.some((lit, i) => lit && !toronto[i]))
})

test('the header says the borders are approximate', () => {
  assert.match(readFileSync(new URL('../src/content/canadaMap.ts', import.meta.url), 'utf8'), /APPROXIMATE/)
})
