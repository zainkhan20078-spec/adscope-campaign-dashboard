import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { addDays, daysBetween, formatDate, isIsoDate, isMonday, localIsoDate, mondayOf } from '../src/domain/dates.ts'
import { examplePlan } from '../src/domain/example.ts'
import { formatMoney, parseNumberInput, toInputText } from '../src/domain/format.ts'
import { advanceableArea, areaConditions, diagnostic, type ConditionState } from '../src/domain/gates.ts'
import {
  costPerQualifiedLead,
  metricValue,
  overallMetric,
  pacing,
  planWeekNumber,
  postDates,
  ratio,
  totals,
} from '../src/domain/metrics.ts'
import { emptyPlan, emptyReport, isEmptyPlan, POST_IDS, type Plan, type StageId, type WeeklyReport } from '../src/domain/plan.ts'
import { parsePlan, serialisePlan } from '../src/domain/validate.ts'

const MONDAY = '2027-01-04'
const week = (n: number) => addDays(MONDAY, (n - 1) * 7)

const report = (n: number, values: Partial<WeeklyReport> = {}, area: StageId = 'start'): WeeklyReport => ({
  ...emptyReport(`${area}-${n}`, week(n), area),
  complete: true,
  ...values,
})

const planWith = (reports: WeeklyReport[], change: (plan: Plan) => void = () => {}): Plan => {
  const plan = emptyPlan('uk')
  plan.budget.targetCostPerQualifiedLead = 30
  plan.areas.trackingConfirmed = true
  plan.reports = reports
  change(plan)
  return plan
}

const good = { spend: 90, qualifiedLeads: 3 }
const costState = (plan: Plan, area: StageId = 'start'): ConditionState =>
  areaConditions(plan, area).find((c) => c.id === 'cost')!.state

describe('dates', () => {
  test('accepts real calendar dates only', () => {
    for (const value of ['2027-01-04', '2028-02-29']) assert.ok(isIsoDate(value), value)
    for (const value of ['2027-02-29', '2027-13-01', '2027-1-4', '', '2027-01-04T00:00:00Z', 20270104, null]) {
      assert.ok(!isIsoDate(value), String(value))
    }
  })

  test('adds days across clock changes, months and years without drifting', () => {
    assert.equal(addDays('2027-03-27', 1), '2027-03-28')
    assert.equal(addDays('2027-03-28', 1), '2027-03-29')
    assert.equal(addDays('2027-10-31', 1), '2027-11-01')
    assert.equal(addDays('2026-12-28', 7), '2027-01-04')
    assert.equal(daysBetween('2027-03-22', '2027-04-05'), 14)
    assert.equal(daysBetween('2027-01-05', '2027-01-04'), -1)
  })

  test('snaps every day of a week to its Monday', () => {
    for (let day = 0; day < 7; day += 1) assert.equal(mondayOf(addDays(MONDAY, day)), MONDAY)
    assert.equal(mondayOf('2027-01-03'), '2026-12-28')
    assert.ok(isMonday(MONDAY))
    assert.ok(!isMonday('2027-01-05'))
  })

  test('reads today from the local clock and formats it in British order', () => {
    assert.equal(localIsoDate(new Date(2027, 0, 4, 23, 59)), MONDAY)
    assert.equal(localIsoDate(new Date(2027, 2, 28, 0, 30)), '2027-03-28')
    assert.equal(formatDate(MONDAY, 'uk', 'short', 2027), '4 Jan')
    assert.equal(formatDate(MONDAY, 'uk', 'long', 2027), '4 January 2027')
    assert.equal(formatDate(MONDAY, 'uk', 'weekday', 2027), 'Mon 4 Jan')
  })
})

describe('numbers', () => {
  test('a ratio is null for a missing figure or a zero denominator, and zero for a zero numerator', () => {
    assert.equal(ratio(null, 4), null)
    assert.equal(ratio(4, null), null)
    assert.equal(ratio(4, 0), null)
    assert.equal(ratio(0, 4), 0)
  })

  test('each metric uses its own two figures', () => {
    const values = {
      ...emptyReport('a', MONDAY, 'start'),
      spend: 200,
      revenue: 500,
      sales: 4,
      qualifiedLeads: 8,
      leads: 10,
      landingViews: 100,
      linkClicks: 150,
      impressions: 3000,
      reach: 1500,
      bookedCalls: 5,
      attendedCalls: 4,
    }
    const expected = {
      costPerQualifiedLead: 25,
      acquisitionCost: 50,
      roas: 2.5,
      linkCtr: 0.05,
      landingConversion: 0.1,
      frequency: 2,
      attendanceRate: 0.8,
    } as const
    for (const [id, value] of Object.entries(expected)) {
      assert.equal(metricValue(values, id as keyof typeof expected), value, id)
      assert.equal(metricValue(emptyReport('b', MONDAY, 'start'), id as keyof typeof expected), null, id)
    }
    assert.equal(costPerQualifiedLead(values), 25)
  })

  test('totals are null only when nothing is recorded', () => {
    const sums = totals([report(1, { spend: 0.1 }), report(2, { spend: 0.2 }), report(3, { sales: 0 })])
    assert.equal(sums.spend, 0.3)
    assert.equal(sums.sales, 0)
    assert.equal(sums.revenue, null)
    assert.equal(totals([]).spend, null)
  })

  test('a metric over several weeks ignores weeks missing either figure', () => {
    const reports = [report(1, good), report(2, { spend: 500 }), report(3, { qualifiedLeads: 9 })]
    assert.equal(overallMetric(reports, 'costPerQualifiedLead'), 30)
    assert.equal(overallMetric([], 'costPerQualifiedLead'), null)
  })

  test('typed numbers are read exactly or refused', () => {
    const value = (text: string, kind: 'money' | 'integer' | 'decimal' = 'money') => {
      const result = parseNumberInput(text, kind, 'uk')
      return result.ok ? result.value : 'error'
    }
    assert.equal(value('£1,200'), 1200)
    assert.equal(value(' 12.50 '), 12.5)
    assert.equal(value('.5'), 0.5)
    assert.equal(value('0'), 0)
    assert.equal(value(''), null)
    for (const text of ['12.345', '1,2,3', '12,5', '-1', '1e3', 'abc', '.', '£', '1 200', '2000000000']) {
      assert.equal(value(text), 'error', text)
    }
    assert.equal(value('2.5', 'integer'), 'error')
    assert.equal(value('£5', 'integer'), 'error')
    assert.equal(value('1,200', 'integer'), 1200)
    assert.equal(parseNumberInput('101', 'decimal', 'uk', { max: 100 }).ok, false)
  })

  test('a stored value is shown so that reading it back gives the same value', () => {
    for (const n of [0, 12.5, 12.05, 1200, 1234567.89]) {
      const result = parseNumberInput(toInputText(n, 'money', 'uk'), 'money', 'uk')
      assert.deepEqual(result, { ok: true, value: n })
    }
    assert.equal(toInputText(12.5, 'money', 'uk'), '12.50')
    assert.equal(toInputText(null, 'money', 'uk'), '')
    assert.equal(formatMoney(1200, 'uk'), '£1,200')
    assert.equal(formatMoney(31.222, 'uk'), '£31.22')
  })
})

describe('pacing and dates of the plan', () => {
  const launched = (reports: WeeklyReport[] = []) =>
    planWith(reports, (p) => {
      p.launchDate = MONDAY
      p.budget.ceiling = 1200
      p.budget.dailyCap = 40
    })

  test('without a launch date or reports there is nothing to measure', () => {
    const result = pacing(emptyPlan('uk'), MONDAY)
    assert.equal(result.status, 'no-launch-date')
    assert.equal(result.spend, null)
    assert.equal(result.remaining, null)
    assert.equal(result.expected, null)
    assert.equal(result.elapsedDays, 0)
    assert.deepEqual(result.points, [])
  })

  test('before launch nothing has elapsed', () => {
    const result = pacing(launched(), '2027-01-03')
    assert.equal(result.status, 'before')
    assert.equal(result.elapsedDays, 0)
    assert.equal(result.expected, 0)
    assert.equal(result.remaining, 1200)
  })

  test('the first and last days count, and elapsed days stop at 28', () => {
    assert.equal(pacing(launched(), MONDAY).elapsedDays, 1)
    const last = pacing(launched(), addDays(MONDAY, 27))
    assert.equal(last.status, 'running')
    assert.equal(last.expected, 1200)
    const after = pacing(launched(), addDays(MONDAY, 60))
    assert.equal(after.status, 'ended')
    assert.equal(after.elapsedDays, 28)
    assert.deepEqual(after.missingWeeks, [1, 2, 3, 4])
  })

  test('spend accumulates by week across areas and excludes weeks outside the plan', () => {
    const result = pacing(
      launched([
        report(3, { spend: 300 }),
        report(1, { spend: 200 }),
        report(1, { spend: 100 }, 'region'),
        report(5, { spend: 900 }),
        report(0, { spend: 50 }),
      ]),
      week(4),
    )
    assert.deepEqual(result.points.map((p) => [p.week, p.spend, p.cumulative]), [
      [1, 300, 300],
      [3, 300, 600],
    ])
    assert.equal(result.spend, 600)
    assert.equal(result.outsideSpend, 950)
    assert.deepEqual(result.missingWeeks, [2])
    assert.deepEqual(result.weeksOverDailyCap, [1, 3])
    assert.equal(result.overCeiling, false)
  })

  test('spend past the ceiling is flagged and leaves a negative remainder', () => {
    const result = pacing(launched([report(1, { spend: 1300 })]), week(2))
    assert.ok(result.overCeiling)
    assert.equal(result.remaining, -100)
  })

  test('week numbers and post dates follow the launch date', () => {
    assert.equal(planWeekNumber(MONDAY, week(4)), 4)
    assert.equal(planWeekNumber(MONDAY, week(5)), null)
    assert.equal(planWeekNumber(MONDAY, week(0)), null)
    assert.equal(planWeekNumber(null, MONDAY), null)
    const dates = postDates(MONDAY)
    assert.equal(dates['w1-mon'], MONDAY)
    assert.equal(dates['w1-fri'], '2027-01-08')
    assert.equal(dates['w4-wed'], '2027-01-27')
    assert.equal(dates['w4-paid'], '2027-01-25')
    assert.ok(Object.values(postDates(null)).every((d) => d === null))
    assert.equal(POST_IDS.length, 16)
  })
})

describe('conditions for widening', () => {
  test('needs a target, then two complete weeks', () => {
    const noTarget = planWith([report(1, good), report(2, good)], (p) => (p.budget.targetCostPerQualifiedLead = null))
    assert.equal(costState(noTarget), 'needs-data')
    assert.equal(areaConditions(noTarget, 'start')[1]!.fixHref, '#/budget')
    assert.equal(costState(planWith([])), 'needs-data')
    assert.equal(costState(planWith([report(1, good)])), 'needs-data')
    assert.equal(costState(planWith([report(1, good), report(2, { ...good, complete: false })])), 'needs-data')
  })

  test('cost exactly on target passes, including where binary arithmetic would not', () => {
    assert.equal(costState(planWith([report(1, good), report(2, good)])), 'met')
    const pennies = { spend: 30.3, qualifiedLeads: 3 }
    const plan = planWith([report(1, pennies), report(2, pennies)], (p) => (p.budget.targetCostPerQualifiedLead = 10.1))
    assert.equal(costState(plan), 'met')
    assert.equal(costState(planWith([report(1, good), report(2, { spend: 90.01, qualifiedLeads: 3 })])), 'unmet')
  })

  test('the weeks must be consecutive', () => {
    assert.equal(costState(planWith([report(1, good), report(3, good)])), 'needs-data')
    assert.equal(
      costState(planWith([report(1, good), report(2, good), report(3, { ...good, complete: false }), report(4, good)])),
      'needs-data',
    )
  })

  test('only the latest two complete weeks count; an unfinished one is ignored', () => {
    const bad = { spend: 500, qualifiedLeads: 1 }
    assert.equal(costState(planWith([report(1, bad), report(2, good), report(3, good)])), 'met')
    assert.equal(costState(planWith([report(1, good), report(2, good), report(3, bad)])), 'unmet')
    assert.equal(costState(planWith([report(1, good), report(2, good), report(3, { ...bad, complete: false })])), 'met')
  })

  test('no qualified leads is unmet; a missing figure needs data', () => {
    assert.equal(costState(planWith([report(1, good), report(2, { spend: 0, qualifiedLeads: 0 })])), 'unmet')
    assert.equal(costState(planWith([report(1, good), report(2, { spend: 90 })])), 'needs-data')
    assert.equal(costState(planWith([report(1, good), report(2, { qualifiedLeads: 3 })])), 'needs-data')
  })

  test('each area is judged on its own weeks', () => {
    const mixed = planWith([report(1, good), report(2, good, 'region'), report(3, good)])
    assert.equal(costState(mixed), 'needs-data')
    const both = planWith([
      report(1, good),
      report(2, good),
      report(1, { spend: 500, qualifiedLeads: 1 }, 'region'),
      report(2, good, 'region'),
    ])
    assert.equal(costState(both), 'met')
    assert.equal(costState(both, 'region'), 'unmet')
  })

  test('meeting the conditions offers the next area and changes nothing', () => {
    const plan = planWith([report(1, good), report(2, good)])
    assert.equal(advanceableArea(plan), 'region')
    assert.equal(plan.areas.current, 'start')
    plan.areas.trackingConfirmed = false
    assert.equal(advanceableArea(plan), null)
  })

  test('after returning to an area only weeks from then on count, and the condition says so', () => {
    const passing = [report(1, good), report(2, good)]
    const returned = planWith(passing, (p) => (p.areas.currentSince = week(3)))
    assert.equal(costState(returned), 'needs-data')
    assert.equal(advanceableArea(returned), null)
    assert.match(areaConditions(returned, 'start').find((c) => c.id === 'cost')!.detail, /Only weeks from 18 Jan( 2027)? count/)

    returned.reports = [...passing, report(3, good)]
    assert.equal(costState(returned), 'needs-data')
    returned.reports = [...passing, report(3, good), report(4, good)]
    assert.equal(advanceableArea(returned), 'region')
  })

  test('the week of the move counts, and reached areas keep their history', () => {
    const plan = planWith([report(2, good), report(3, good)], (p) => (p.areas.currentSince = week(2)))
    assert.equal(costState(plan), 'met')
    plan.areas.current = 'region'
    plan.areas.currentSince = week(4)
    assert.equal(costState(plan), 'met')
  })

  test('before the plan has ever moved, every week counts and no date is mentioned', () => {
    const plan = planWith([report(1, good), report(2, good)])
    assert.equal(plan.areas.currentSince, null)
    assert.equal(costState(plan), 'met')
    assert.doesNotMatch(areaConditions(plan, 'start').find((c) => c.id === 'cost')!.detail, /count/)
  })

  test('old weeks in a later area do not count once the plan returns from it', () => {
    const plan = planWith([report(1, good, 'region'), report(2, good, 'region')], (p) => (p.areas.currentSince = week(3)))
    assert.equal(costState(plan, 'region'), 'needs-data')
  })

  test('the South East also needs capacity; the rest of the UK needs economics and sales', () => {
    const plan = planWith([report(1, good, 'region'), report(2, good, 'region')], (p) => (p.areas.current = 'region'))
    assert.equal(advanceableArea(plan), null)
    plan.areas.capacityConfirmed = true
    assert.equal(advanceableArea(plan), 'country')
    assert.deepEqual(areaConditions(plan, 'country').map((c) => c.state), ['unmet', 'needs-data'])
    plan.areas.economicsConfirmed = true
    plan.reports = [report(1, { sales: 1, revenue: 80 })]
    assert.deepEqual(areaConditions(plan, 'country').map((c) => c.state), ['met', 'met'])
    plan.areas.current = 'country'
    assert.equal(advanceableArea(plan), null)
  })

  test('spend of twice the target without a qualified lead asks for a look', () => {
    const dry = { spend: 30, qualifiedLeads: 0 }
    assert.equal(diagnostic(emptyPlan('uk')).state, 'no-target')
    assert.equal(diagnostic(planWith([])).state, 'no-data')
    assert.equal(diagnostic(planWith([report(1, good), report(2, dry)])).state, 'ok')
    const due = diagnostic(planWith([report(1, good), report(2, dry), report(3, dry)]))
    assert.equal(due.state, 'investigate')
    assert.equal(due.spendSinceQualifiedLead, 60)
    assert.equal(diagnostic(planWith([report(1, dry), report(2, dry), report(3, good)])).state, 'ok')
    const running = planWith([report(1, { ...dry, complete: false })])
    assert.equal(diagnostic(running, 'start', week(1)).state, 'no-data')
    assert.equal(diagnostic(planWith([report(1, dry), report(2, dry)]), 'region').state, 'no-data')
  })
})

describe('saved files', () => {
  const full = () => examplePlan('uk', '2027-02-10')

  test('a plan survives export and import unchanged', () => {
    for (const plan of [emptyPlan('uk'), full()]) {
      assert.deepEqual(parsePlan(serialisePlan(plan)), { ok: true, plan })
    }
  })

  const rejects = (change: (file: any) => void, mention?: string) => {
    const file = JSON.parse(serialisePlan(full()))
    change(file)
    const result = parsePlan(JSON.stringify(file))
    assert.equal(result.ok, false, mention)
    if (!result.ok && mention) assert.match(result.error, new RegExp(mention))
  }

  test('refuses what is not a plan', () => {
    for (const text of ['', '{', 'null', '[]', '"plan"', '42', '{}', `"${'x'.repeat(3_000_000)}"`]) {
      assert.equal(parsePlan(text).ok, false, text.slice(0, 20))
    }
  })

  test('refuses another format version and says which', () => {
    rejects((f) => (f.version = 2), 'version 2')
    rejects((f) => delete f.version, 'no format version')
  })

  test('refuses wrong types, ranges and dates', () => {
    rejects((f) => (f.budget.ceiling = '1200'), 'spend ceiling')
    rejects((f) => (f.budget.ceiling = -1), 'spend ceiling')
    rejects((f) => (f.budget.mainShare = 101), 'main test share')
    rejects((f) => (f.launchDate = '2027-01-19'), 'Launch date')
    rejects((f) => (f.areas.currentSince = '2027-01-19'), 'last area change')
    rejects((f) => delete f.areas.currentSince, 'last area change')
    rejects((f) => (f.reports[0].spend = 1e300), 'spend')
    rejects((f) => (f.reports[0].leads = 1.5), 'leads')
    rejects((f) => (f.reports[0].area = 'mars'), 'area')
    rejects((f) => (f.reports[0].weekStart = 'soon'), 'week starting')
    rejects((f) => delete f.reports[0].notes, 'notes')
    rejects((f) => delete f.posts['w2-wed'], 'week 2 wednesday')
    rejects((f) => (f.checklist.offer.done = 'yes'), 'done mark')
    rejects((f) => (f.business.name = 'x'.repeat(6000)), 'Business name')
    rejects((f) => (f.reports = {}), 'Weekly records')
  })

  test('refuses repeated ids and two reports for one week and area', () => {
    rejects((f) => (f.reports[1].id = f.reports[0].id), 'repeated ids')
    rejects((f) => (f.reports[1].weekStart = f.reports[0].weekStart), 'week and area')
  })

  test('drops unknown and hostile keys', () => {
    const json = serialisePlan(full()).replace('{', '{"__proto__": {"polluted": true}, "constructor": 1,')
    const result = parsePlan(json)
    assert.ok(result.ok)
    assert.deepEqual(result.plan, full())
    assert.equal(({} as Record<string, unknown>).polluted, undefined)
    assert.equal(Object.getPrototypeOf(result.plan), Object.prototype)
  })
})

describe('example plan', () => {
  // A launch that spans the spring clock change, a new year, and a Sunday.
  for (const today of ['2026-12-30', '2027-04-04', '2027-11-01']) {
    test(`is consistent when loaded on ${today}`, () => {
      const plan = examplePlan('uk', today)
      assert.ok(plan.isExample)
      assert.ok(!isEmptyPlan(plan))
      assert.ok(parsePlan(serialisePlan(plan)).ok)
      assert.ok(isMonday(plan.launchDate!))
      assert.equal(daysBetween(plan.launchDate!, mondayOf(today)), 21)
      assert.equal(plan.reports.length, 3)

      plan.reports.forEach((r, i) => {
        assert.equal(r.weekStart, addDays(plan.launchDate!, i * 7))
        assert.ok(r.complete && addDays(r.weekStart, 6) < today)
        const funnel = [r.impressions, r.reach, r.linkClicks, r.landingViews, r.leads, r.qualifiedLeads, r.bookedCalls, r.attendedCalls, r.sales] as number[]
        funnel.slice(1).forEach((n, j) => assert.ok(n <= funnel[j]!, `week ${i + 1}, step ${j + 1}`))
        assert.ok(r.spend! <= plan.budget.dailyCap! * 7)
      })

      const spent = pacing(plan, today)
      assert.ok(spent.spend! <= plan.budget.ceiling!)
      assert.deepEqual(spent.missingWeeks, [])
      assert.deepEqual(spent.weeksOverDailyCap, [])
      assert.equal(advanceableArea(plan), 'region')
      assert.equal(diagnostic(plan).state, 'ok')
      for (const item of Object.values(plan.checklist)) assert.ok(item.done && item.due! < plan.launchDate!)
    })
  }
})
