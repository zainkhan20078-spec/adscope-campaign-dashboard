import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { spainDots, spainMap } from '../src/content/spainMap.ts'

const stages = [0, 1, 2].map((stage) => spainDots.filter((dot) => dot[2] === stage))

test('the Spain map has every stage, with Madrid dots nearest its centre', () => {
  for (const dots of stages) assert.ok(dots.length > 0)
  assert.ok(stages[0]!.length >= 8, 'Madrid reads as a cluster')

  const mean = stages.map((dots) => dots.reduce((sum, dot) => sum + dot[3], 0) / dots.length)
  assert.ok(mean[0]! < mean[1]! && mean[1]! < mean[2]!)
  assert.equal(spainDots.reduce((near, dot) => (dot[3] < near[3] ? dot : near))[2], 0)
  assert.ok(Math.max(...stages[0]!.map((dot) => dot[3])) < 80)
  assert.equal(new Set(spainDots.map(([x, y]) => `${x},${y}`)).size, spainDots.length)
})

test('the Canary Islands sit in the inset, and only they do', () => {
  const { x, y, width, height } = spainMap.inset
  const inside = spainDots.filter((dot) => dot[0] >= x && dot[0] <= x + width && dot[1] >= y && dot[1] <= y + height)
  assert.ok(inside.length >= 7)
  for (const dot of inside) assert.ok(dot[2] === 2 && dot[3] > 1500)
  assert.equal(spainDots.filter((dot) => dot[3] > 1500).length, inside.length)
})

// The generator checks cities against the outlines; this checks the dots it wrote. d3-geo has no types here, so
// cities are placed by great-circle distance from Madrid and bearing, which the conic projection keeps closely.
const MADRID = [-3.703, 40.417] as const
const CITIES: readonly (readonly [stage: number, name: string, lon: number, lat: number])[] = [
  [0, 'Madrid', -3.7, 40.42], [0, 'Alcala de Henares', -3.36, 40.48], [0, 'Mostoles', -3.86, 40.32],
  [1, 'Cuenca', -2.13, 40.07], [1, 'Albacete', -1.86, 38.99], [1, 'Ciudad Real', -3.93, 38.99],
  [1, 'Valladolid', -4.72, 41.65], [1, 'Leon', -5.57, 42.6], [1, 'Zamora', -5.75, 41.5],
  [1, 'Salamanca', -5.66, 40.97], [1, 'Burgos', -3.7, 42.34], [1, 'Soria', -2.47, 41.76],
  [1, 'Caceres', -6.37, 39.47], [1, 'Badajoz', -6.97, 38.88], [1, 'Toledo', -4.03, 39.7],
  [2, 'Oviedo', -5.85, 43.36], [2, 'Santander', -3.81, 43.4], [2, 'Zaragoza', -0.89, 41.65],
  [2, 'Barcelona', 2.17, 41.39], [2, 'Valencia', -0.38, 39.47], [2, 'Murcia', -1.13, 37.99],
  [2, 'Cordoba', -4.78, 37.89], [2, 'Sevilla', -5.98, 37.39], [2, 'Malaga', -4.42, 36.72],
  [2, 'A Coruna', -8.41, 43.3],
]

test('cities fall on dots of their stage', () => {
  // Lambert conformal conic with the generator's parallels (37 and 43) and upright meridian (Madrid's).
  const rad = Math.PI / 180
  const t = (lat: number) => Math.tan(Math.PI / 4 + (lat * rad) / 2)
  const n = Math.log(Math.cos(37 * rad) / Math.cos(43 * rad)) / Math.log(t(43) / t(37))
  const f = (Math.cos(37 * rad) * t(37) ** n) / n
  const project = (lon: number, lat: number) => {
    const r = f / t(lat) ** n
    const angle = n * (lon + 3.7) * rad
    return [r * Math.sin(angle), r * Math.cos(angle)] as const
  }
  // Map units per projected unit, read from the generator so the two cannot drift apart unnoticed.
  const source = readFileSync(new URL('../scripts/generate-map.mjs', import.meta.url), 'utf8')
  assert.match(source, /rotate\(\[3\.7, 0\]\)\.parallels\(\[37, 43\]\)/)
  const far = spainDots.filter((dot) => dot[3] > 300 && dot[3] < 600)
  const scales = far.map((dot) => (Math.hypot(dot[0] - spainMap.madrid.x, dot[1] - spainMap.madrid.y) / dot[3]) * 6371)
  const scale = scales.sort((a, b) => a - b)[Math.floor(scales.length / 2)]!

  const [ox, oy] = project(...MADRID)
  for (const [stage, name, lon, lat] of CITIES) {
    const [px, py] = project(lon, lat)
    const x = spainMap.madrid.x + (px - ox) * scale
    const y = spainMap.madrid.y + (py - oy) * scale
    const distance = (dot: (typeof spainDots)[number]) => Math.hypot(dot[0] - x, dot[1] - y)
    const nearest = spainDots.reduce((best, dot) => (distance(dot) < distance(best) ? dot : best))
    assert.ok(distance(nearest) < spainMap.spacing * 1.5, `${name} has no dot nearby`)
    assert.equal(nearest[2], stage, name)
  }
})
