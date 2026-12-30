import assert from 'node:assert/strict'
import { test } from 'node:test'
import { labelBaseline, labelsFit } from '../src/components/charts/labels.ts'
import { examplePlan } from '../src/domain/example.ts'
import { emptyPlan, emptyReport, type WeeklyReport } from '../src/domain/plan.ts'
import {
  funnel,
  missingForComplete,
  nextUnreportedWeek,
  reportRows,
  sanityWarnings,
  weeklySeries,
  type CsvLabels,
} from '../src/domain/weekly.ts'
import { toCsv } from '../src/lib/download.ts'

const report = (weekStart: string, values: Partial<WeeklyReport> = {}): WeeklyReport => ({
  ...emptyReport(weekStart, weekStart, 'start'),
  ...values,
})
const context = { today: '2027-02-01', launchDate: '2027-01-04', dailyCap: 40 }
const ids = (values: Partial<WeeklyReport>, weekStart = '2027-01-04') =>
  sanityWarnings(report(weekStart, values), context).map((w) => w.id)

test('impossible-looking entries are warned about, blanks are not', () => {
  assert.deepEqual(ids({}), [])
  assert.deepEqual(ids({ leads: 4, qualifiedLeads: 5 }), ['qualified'])
  assert.deepEqual(ids({ reach: 101, impressions: 100, linkClicks: 120 }), ['reach', 'clicks'])
  assert.deepEqual(ids({ revenue: 50 }), ['revenue'])
  assert.deepEqual(ids({ revenue: 50, sales: 0 }), ['revenue'])
  assert.deepEqual(ids({ revenue: 50, sales: 1 }), [])
  assert.deepEqual(ids({ bookedCalls: 2, attendedCalls: 3 }), ['attended'])
  assert.deepEqual(ids({ spend: 281 }), ['over-cap'])
  assert.deepEqual(ids({ spend: 0, impressions: 10 }), ['delivery-without-spend'])
  assert.deepEqual(ids({}, '2027-02-01'), ['unfinished-week'])
  assert.deepEqual(ids({}, '2026-12-28'), ['before-launch'])
})

test('completion needs spend and qualified leads, and zero counts', () => {
  assert.deepEqual(missingForComplete(report('2027-01-04')), ['spend', 'qualifiedLeads'])
  assert.deepEqual(missingForComplete(report('2027-01-04', { spend: 0, qualifiedLeads: 0 })), [])
})

test('the next unreported week fills gaps first', () => {
  const next = (weeks: string[], launchDate: string | null = '2027-01-04') =>
    nextUnreportedWeek({ ...emptyPlan('uk'), launchDate, reports: weeks.map((w) => report(w)) }, 'start', '2027-02-03')
  assert.equal(next([]), '2027-01-04')
  assert.equal(next(['2027-01-04', '2027-01-18']), '2027-01-11')
  assert.equal(next(['2027-01-04', '2027-01-11']), '2027-01-18')
  assert.equal(next([], null), '2027-01-25')
  assert.equal(next(['2027-01-11'], null), '2027-01-18')
})

test('the weekly series keeps gaps and divides sums', () => {
  const series = weeklySeries([
    report('2027-01-04', { spend: 100, qualifiedLeads: 1 }),
    { ...report('2027-01-04', { spend: 100, qualifiedLeads: 9 }), id: 'b', area: 'region' },
    report('2027-01-18', { spend: 50 }),
  ], '2027-02-03')
  assert.deepEqual(series.map((p) => [p.spend, p.costPerQualifiedLead]), [[200, 20], [null, null], [50, null]])
  assert.deepEqual(weeklySeries([], '2027-02-03'), [])
})

test('funnel rates use only weeks holding both figures', () => {
  const steps = funnel([
    report('2027-01-04', { landingViews: 100, leads: 10, qualifiedLeads: 5 }),
    report('2027-01-11', { leads: 30 }),
  ])
  assert.equal(steps[1]!.count, 40)
  assert.equal(steps[1]!.rate, 0.1)
  assert.equal(steps[2]!.rate, 0.5)
  assert.deepEqual(steps[5], { field: 'sales', count: null, rate: null })
})

test('the export leaves blanks blank and defuses formulas in notes', () => {
  const same = new Proxy({}, { get: (_, key) => String(key) }) as never
  const labels: CsvLabels = { week: 'Week', area: 'Area', complete: 'Complete', inWindow: 'In window', yes: 'Yes', no: 'No', currency: 'Currency', areas: same, fields: same, metrics: same, notes: same }
  const plan = examplePlan('uk', '2027-01-27')
  plan.reports = [report('2027-01-04', { spend: 0, notes: { observations: '=HYPERLINK("x")', nextActions: 'a, "b"', decision: '' } })]
  const [header, row] = reportRows(plan, labels, '2027-01-27')
  assert.equal(header!.length, row!.length)
  assert.equal(row![header!.indexOf('spend')], '0')
  assert.equal(row![header!.indexOf('revenue')], '')
  assert.match(toCsv([row!]), /"'=HYPERLINK\(""x""\)","a, ""b""",""$/)
})

test('a value label never sits on the target line', () => {
  // Baseline minus 11 to baseline plus 3 is the text; the line must be outside it.
  for (let barTop = 30; barTop <= 170; barTop += 0.5) {
    const baseline = labelBaseline(barTop, 100)
    assert.ok(100 <= baseline - 11 - 3 || 100 >= baseline + 3 + 3, `bar top ${barTop}`)
    assert.ok(baseline + 3 <= barTop, `label inside bar at ${barTop}`)
  }
  assert.equal(labelBaseline(50, null), 45)
  assert.ok(labelsFit(['£31.22'], 96))
  assert.ok(!labelsFit(['£1,234.56'], 60))
})
