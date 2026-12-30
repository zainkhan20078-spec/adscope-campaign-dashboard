import assert from 'node:assert/strict'
import { test } from 'node:test'
import { slots, weeks } from '../src/content/calendar.ts'
import { checklist } from '../src/content/checklist.ts'
import { reportRows } from '../src/content/report.ts'
import { ukDots } from '../src/content/ukMap.ts'
import { toCsv } from '../src/lib/downloadCsv.ts'

const assertUnique = (ids: readonly unknown[]) => assert.equal(new Set(ids).size, ids.length)

test('toCsv quotes every field, doubles quotes and keeps commas and newlines inside them', () => {
  assert.equal(toCsv([['a,b', 'say "hi"'], ['line\nbreak', '']]), '"a,b","say ""hi"""\r\n"line\nbreak",""')
})

test('checklist ids are unique', () => {
  assertUnique(checklist.map((item) => item.id))
})

test('calendar entry ids are unique and every week fills every slot', () => {
  assertUnique(weeks.flatMap((week) => slots.map((slot) => `${week.number}-${slot.id}`)))
  for (const week of weeks) {
    assert.deepEqual(Object.keys(week.entries).sort(), slots.map((slot) => slot.id).sort())
  }
})

test('report metrics, which key the rows, are unique', () => {
  assertUnique(reportRows.map((row) => row.metric))
})

test('the map has every region, with London dots nearest to London', () => {
  const distances = [0, 1, 2].map((region) => ukDots.filter((dot) => dot[2] === region).map((dot) => dot[3]))
  for (const km of distances) assert.ok(km.length > 0)

  const mean = distances.map((km) => km.reduce((sum, value) => sum + value, 0) / km.length)
  assert.ok(mean[0] < mean[1] && mean[1] < mean[2])
  assert.equal(ukDots.reduce((near, dot) => (dot[3] < near[3] ? dot : near))[2], 0)
  assert.ok(Math.max(...distances[0]) < 40)
})
