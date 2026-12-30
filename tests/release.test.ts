import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { areaPoints } from '../src/content/areas.ts'
import { MARKET_IDS } from '../src/content/markets/index.ts'
import { readDateEntry } from '../src/domain/dates.ts'
import { csvStyle, parseNumberInput } from '../src/domain/format.ts'
import { areaConditions, countedFrom, diagnostic } from '../src/domain/gates.ts'
import { emptyPlan, emptyReport, type Plan, type StageId } from '../src/domain/plan.ts'
import { parsePlan, serialisePlan } from '../src/domain/validate.ts'
import { reportRows, type CsvLabels } from '../src/domain/weekly.ts'
import { toCsv } from '../src/lib/download.ts'
import { deferSave, flushSaves } from '../src/state/pending.ts'
import { changes } from '../src/state/reducer.ts'

describe('area points', () => {
  test('ask for start-area results to be kept apart from later areas, never city by city', () => {
    for (const market of MARKET_IDS) {
      const [first] = areaPoints.start(market)
      assert.match(first!, /apart from (those of )?later areas/, market)
      assert.doesNotMatch(first!, /separately/, market)
    }
  })
})

const TODAY = '2027-01-20'
const week = (weekStart: string, area: StageId = 'start') => ({
  ...emptyReport(`${area}-${weekStart}`, weekStart, area),
  complete: true,
  spend: 90,
  qualifiedLeads: 3,
})

function passing(): Plan {
  const plan = emptyPlan('us')
  plan.launchDate = '2027-01-04'
  plan.budget.targetCostPerQualifiedLead = 30
  plan.areas.trackingConfirmed = true
  plan.reports = [week('2027-01-04'), week('2027-01-11')]
  return plan
}
const cost = (plan: Plan, area: StageId = 'start') => areaConditions(plan, area, TODAY).find((c) => c.id === 'cost')!

describe('changing the start cities', () => {
  test('stops weeks from before the change counting towards widening, and says why', () => {
    const before = passing()
    assert.equal(cost(before).state, 'met')
    const after = changes.startCities(['chicago'], TODAY)(before)
    assert.equal(countedFrom(after, 'start'), '2027-01-18')
    assert.equal(cost(after).state, 'needs-data')
    assert.match(cost(after).detail, /Only weeks from 18 Jan.*|Only weeks from Jan 18.*/)
    assert.match(cost(after).detail, /start cities changed/)
  })

  test('counts for the current and later areas only, and never moves an older cut-off back', () => {
    const plan = passing()
    plan.areas = { ...plan.areas, current: 'region', currentSince: '2027-01-11' }
    const after = changes.startCities(['chicago'], TODAY)(plan)
    assert.equal(countedFrom(after, 'region'), '2027-01-18')
    assert.equal(countedFrom(after, 'start'), '2027-01-04')
  })

  test('sets no cut-off when nothing is recorded, or nothing changes', () => {
    const empty = changes.startCities(['chicago'], TODAY)(emptyPlan('us'))
    assert.equal(empty.areas.citiesSince, null)
    const plan = passing()
    assert.equal(changes.startCities(plan.startCities, TODAY)(plan), plan)
  })

  test('leaves the spend check exactly as strict', () => {
    const plan = passing()
    plan.reports.push({ ...week('2027-01-18'), qualifiedLeads: 0, spend: 100 })
    const after = changes.startCities(['chicago'], '2027-01-27')(plan)
    assert.deepEqual(diagnostic(after, 'start', '2027-01-27'), diagnostic(plan, 'start', '2027-01-27'))
    assert.equal(diagnostic(after, 'start', '2027-01-27').state, 'investigate')
  })

  test('the cut-off survives export and import; files without it still open', () => {
    const after = changes.startCities(['chicago'], TODAY)(passing())
    const back = parsePlan(serialisePlan(after), { today: TODAY })
    assert.ok(back.ok && back.plan.areas.citiesSince === '2027-01-18')
    const old = JSON.parse(serialisePlan(passing()))
    delete old.areas.citiesSince
    const parsed = parsePlan(JSON.stringify(old), { today: TODAY })
    assert.ok(parsed.ok && parsed.plan.areas.citiesSince === null)
  })
})

describe('reading a date box', () => {
  const read = (text: string, badInput = false, snap = true) => readDateEntry(text, { badInput, snap, today: TODAY })

  test('never saves or clears from a half-typed date', () => {
    assert.deepEqual(read('', true), { kind: 'refuse', reason: 'partial' })
    assert.deepEqual(read('0202-01-05'), { kind: 'refuse', reason: 'partial' })
  })

  test('saves a whole date, moved to Monday when asked, and a deliberately emptied box', () => {
    assert.deepEqual(read('2027-01-06'), { kind: 'save', value: '2027-01-04' })
    assert.deepEqual(read('2027-01-06', false, false), { kind: 'save', value: '2027-01-06' })
    assert.deepEqual(read(''), { kind: 'save', value: null })
    assert.deepEqual(read('2199-01-06'), { kind: 'refuse', reason: 'range' })
  })
})

describe('saves put off until a press ends', () => {
  test('each runs once, in order, when anything flushes them', () => {
    const ran: number[] = []
    deferSave(() => ran.push(1))
    deferSave(() => ran.push(2))
    flushSaves()
    flushSaves()
    assert.deepEqual(ran, [1, 2])
  })
})

describe('the CSV for a spreadsheet in Spain', () => {
  const labels = new Proxy({}, { get: (_, key) => (['areas', 'fields', 'metrics', 'notes'].includes(String(key)) ? labels : String(key)) }) as CsvLabels
  const rows = (market: 'es' | 'uk') => {
    const plan = emptyPlan(market)
    plan.reports = [{ ...emptyReport('a', '2027-01-04', 'start'), spend: 1200.5, qualifiedLeads: 7, impressions: 12000 }]
    return toCsv(reportRows(plan, labels, TODAY), csvStyle(market).separator)
  }

  test('separates with semicolons and writes decimals with a comma', () => {
    const text = rows('es')
    assert.match(text, /^"week";"area"/)
    assert.match(text, /"1200,5"/)
    assert.match(text, /"171,5"/)
    assert.match(text, /"12000"/)
  })

  test('is unchanged elsewhere', () => {
    assert.match(rows('uk'), /^"week","area"/)
    assert.match(rows('uk'), /"1200\.5"/)
  })
})

describe('map dots in dark mode', () => {
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
  const dark = css.slice(css.indexOf('[data-theme="dark"] {'))
  const token = (name: string) => new RegExp(`--${name}: (#[0-9a-f]{6});`).exec(dark)![1]!
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const contrast = (a: string, b: string) => {
    const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (high! + 0.05) / (low! + 0.05)
  }

  test('stand out from the page and stay well behind the lit area', () => {
    assert.ok(contrast(token('dot'), token('page')) >= 2.4)
    assert.ok(contrast(token('accent'), token('dot')) >= 2.5)
  })
})

describe('a decimal typed into a count', () => {
  test('is answered with the rule for counts, not advice that would also be refused', () => {
    for (const [market, text] of [['es', '12.50'], ['uk', '12,50']] as const) {
      assert.deepEqual(parseNumberInput(text, 'integer', market), { ok: false, error: 'Enter a whole number.' })
    }
  })
})

describe('printing from the dark theme', () => {
  test('uses the light tokens, because paper gets no dark background', () => {
    const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
    assert.match(css, /@media screen \{\s*\[data-theme="dark"\] \{/)
  })
})
