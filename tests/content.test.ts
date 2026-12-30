import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ROUTES, parseRoute } from '../src/app/routes.ts'
import { ukDots } from '../src/content/ukMap.ts'

test('the map has every region, with London dots nearest to London', () => {
  const distances = [0, 1, 2].map((region) => ukDots.filter((dot) => dot[2] === region).map((dot) => dot[3]))
  for (const km of distances) assert.ok(km.length > 0)

  const mean = distances.map((km) => km.reduce((sum, value) => sum + value, 0) / km.length)
  assert.ok(mean[0]! < mean[1]! && mean[1]! < mean[2]!)
  assert.equal(ukDots.reduce((near, dot) => (dot[3] < near[3] ? dot : near))[2], 0)
  assert.ok(Math.max(...distances[0]!) < 40)
})

test('unknown addresses fall back to the overview', () => {
  for (const { id, href } of ROUTES) assert.equal(parseRoute(href), id)
  for (const hash of ['', '#', '#/nowhere', '#main', '#/setup/extra']) assert.equal(parseRoute(hash), 'overview', hash)
  assert.equal(parseRoute('#/reports?week=2'), 'reports')
})
