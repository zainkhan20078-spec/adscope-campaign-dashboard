import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { weekConflict } from '../src/domain/conflict.ts'
import { addDays, formatDate, isPlausibleDate } from '../src/domain/dates.ts'
import { examplePlan } from '../src/domain/example.ts'
import { advanceableArea, areaConditions, diagnostic } from '../src/domain/gates.ts'
import { launchMove } from '../src/domain/launch.ts'
import { pacing, splitByWindow } from '../src/domain/metrics.ts'
import { headline, nextActions } from '../src/domain/overview.ts'
import { emptyPlan, emptyReport, isEmptyPlan, type Plan, type StageId, type WeeklyReport } from '../src/domain/plan.ts'
import { parsePlan, serialisePlan } from '../src/domain/validate.ts'
import { nextUnreportedWeek, weeklySeries } from '../src/domain/weekly.ts'
import { drafts, hasUnsavedWork, markUnsaved } from '../src/state/drafts.ts'
import { changes, planReducer, type PlanState } from '../src/state/reducer.ts'
import { loadPlan, storageKey, type PlanStorage } from '../src/state/storage.ts'

const LAUNCH = '2027-01-04'
const week = (n: number) => addDays(LAUNCH, (n - 1) * 7)
/** The Wednesday of plan week 4. */
const TODAY = addDays(LAUNCH, 23)

const report = (n: number, values: Partial<WeeklyReport> = {}, area: StageId = 'start'): WeeklyReport => ({
  ...emptyReport(`${area}-${n}`, week(n), area),
  ...values,
})
const good = { spend: 90, qualifiedLeads: 3, complete: true }
const planWith = (reports: WeeklyReport[], change: (plan: Plan) => void = () => {}): Plan => {
  const plan = emptyPlan('uk')
  plan.launchDate = LAUNCH
  plan.budget.ceiling = 1200
  plan.budget.targetCostPerQualifiedLead = 30
  plan.areas.trackingConfirmed = true
  plan.reports = reports
  change(plan)
  return plan
}
const check = (reports: WeeklyReport[], today = TODAY) => diagnostic(planWith(reports), 'start', today)
const blockers = (plan: Plan, today = TODAY) =>
  areaConditions(plan, plan.areas.current, today)
    .map((c) => c.id)
    .filter((id) => id === 'spend-limit' || id === 'spend-check')

describe('1. spend check', () => {
  test('a finished week counts whether or not it is marked complete', () => {
    const result = check([report(1, { spend: 500, qualifiedLeads: 0 })])
    assert.equal(result.state, 'investigate')
    assert.equal(result.spendSinceQualifiedLead, 500)
    assert.equal(result.provisional, false)
  })

  test('a week in progress counts once its spend reaches the threshold, as provisional', () => {
    const at = (spend: number) => check([report(3, good), report(4, { spend, qualifiedLeads: 0 })])
    assert.equal(at(59).state, 'ok')
    assert.equal(at(59).spendSinceQualifiedLead, 0)
    assert.equal(at(60).state, 'investigate')
    assert.equal(at(60).provisional, true)
  })

  test('spend with blank qualified leads cannot be checked', () => {
    assert.equal(check([report(1, good), report(2, { spend: 500 })]).state, 'unknown')
    assert.equal(check([report(1, { spend: 40 })]).state, 'unknown')
    assert.equal(check([report(1, good), report(2, { qualifiedLeads: 0 })]).state, 'unknown')
    // Newer weeks alone are enough to investigate, whatever the older blank one held.
    assert.equal(check([report(1, { spend: 40 }), report(2, { spend: 80, qualifiedLeads: 0 })]).state, 'investigate')
  })

  test('widening is blocked, and says why, while over the ceiling or under investigation', () => {
    const passing = [report(1, good), report(2, good)]
    assert.equal(advanceableArea(planWith(passing), TODAY), 'region')

    const over = planWith(passing, (p) => (p.budget.ceiling = 100))
    assert.equal(advanceableArea(over, TODAY), null)
    assert.deepEqual(blockers(over), ['spend-limit'])

    const dry = planWith([...passing, report(3, { spend: 500, qualifiedLeads: 0 })])
    assert.equal(advanceableArea(dry, TODAY), null)
    assert.deepEqual(blockers(dry), ['spend-check'])
    assert.ok(!nextActions(dry, TODAY).some((a) => a.id === 'widen'))

    const blank = planWith([...passing, report(3, { spend: 500 })])
    assert.equal(advanceableArea(blank, TODAY), null)
    assert.ok(nextActions(blank, TODAY).some((a) => a.id === 'spend-unchecked'))
  })
})

describe('2. two tabs', () => {
  const opened = report(3, good)
  const session = (mine: Partial<WeeklyReport>, isNew = false) => ({
    planId: '',
    opened,
    mine: { ...opened, ...mine },
    isNew,
  })

  test('an unchanged record saves without asking', () => {
    assert.equal(weekConflict(session({ spend: 100 }), planWith([opened])), null)
    assert.equal(weekConflict(session({}, true), planWith([])), null)
  })

  test('a record changed elsewhere is reported, and keeping mine keeps their other changes', () => {
    const notes = { ...opened.notes, observations: 'from tab A' }
    const found = weekConflict(session({ notes }), planWith([{ ...opened, spend: 999 }]))
    assert.equal(found?.kind, 'changed')
    assert.ok(found?.kind === 'changed')
    assert.deepEqual(found.theirs, ['spend'])
    assert.deepEqual(found.mine, ['observations'])
    assert.equal(found.merged.spend, 999)
    assert.equal(found.merged.notes.observations, 'from tab A')
  })

  test('a record deleted elsewhere is not revived without asking', () => {
    assert.equal(weekConflict(session({ spend: 1 }), planWith([]))?.kind, 'deleted')
  })

  test('a plan replaced elsewhere is not written into', () => {
    const other = planWith([], (p) => (p.id = 'another'))
    assert.equal(weekConflict(session({}, true), other)?.kind, 'replaced')
  })
})

describe('3. drafts belong to one plan', () => {
  test('a draft is not offered to another plan', () => {
    drafts.set('uk', 'a', { value: 1 })
    assert.deepEqual(drafts.get('uk', 'a'), { value: 1 })
    assert.equal(drafts.get('uk', 'b'), null)
    assert.equal(hasUnsavedWork(), true)
    drafts.clear('uk')
    assert.equal(drafts.get('uk', 'a'), null)
    assert.equal(hasUnsavedWork(), false)
  })

  test('7. half-typed fields count as unsaved work', () => {
    markUnsaved('field', true)
    assert.equal(hasUnsavedWork(), true)
    markUnsaved('field', false)
    assert.equal(hasUnsavedWork(), false)
  })
})

describe('4. dates', () => {
  test('only 2020 to five years ahead is plausible', () => {
    for (const d of ['2019-12-30', '2020-01-01', '2031-12-30']) assert.ok(isPlausibleDate(d, '2026-12-30'), d)
    for (const d of ['0001-01-01', '2019-12-29', '2031-12-31', '2206-12-01', '9999-12-27'])
      assert.ok(!isPlausibleDate(d, '2026-12-30'), d)
  })

  test('the year is shown when it is not the current one', () => {
    assert.equal(formatDate('2027-01-04', 'uk', 'short', 2027), '4 Jan')
    assert.equal(formatDate('2027-01-04', 'uk', 'short', 2026), '4 Jan 2027')
    assert.equal(formatDate('2027-01-04', 'uk', 'weekday', 2026), 'Mon 4 Jan 2027')
  })

  const file = (change: (p: any) => void) => {
    const plan = JSON.parse(serialisePlan(examplePlan('uk', TODAY)))
    change(plan)
    return JSON.stringify(plan)
  }

  test('imports refuse far-off dates in plain words', () => {
    for (const weekStart of ['0001-01-01', '2206-12-01', '9999-12-27']) {
      const result = parsePlan(file((p) => (p.reports[0].weekStart = weekStart)), { today: TODAY })
      assert.ok(!result.ok, weekStart)
      assert.match(result.error, /between 2020 and 2032/)
      assert.doesNotMatch(result.error, /reports\[|weekStart/)
    }
  })

  test('import errors name the week and the field', () => {
    const result = parsePlan(file((p) => (p.reports[0].spend = '1')), { today: TODAY })
    assert.ok(!result.ok)
    assert.match(result.error, /^Week of 4 Jan( 2027)?, spend should be/)
  })

  test('saved data with a far-off week keeps every record', () => {
    const data = new Map([[storageKey('uk'), file((p) => (p.reports[0].weekStart = '2206-12-01'))]])
    const storage: PlanStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) }
    const loaded = loadPlan(storage, 'uk', TODAY)
    assert.equal(loaded.plan.reports.length, 3)
    assert.equal(loaded.notice?.kind, 'dates')
  })

  test('saved data with a far-off launch date is set aside, not lost', () => {
    const raw = file((p) => (p.launchDate = '9999-12-27'))
    const data = new Map([[storageKey('uk'), raw]])
    const storage: PlanStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) }
    const loaded = loadPlan(storage, 'uk', TODAY)
    assert.equal(loaded.plan.launchDate, null)
    assert.equal(loaded.plan.reports.length, 3)
    assert.ok([...data.values()].includes(raw) && data.size === 2)
  })

  test('damaged saved text does not talk about choosing a file', () => {
    const storage: PlanStorage = { getItem: () => '{oops', setItem: () => {} }
    const loaded = loadPlan(storage, 'uk', TODAY)
    assert.ok(loaded.notice?.kind === 'unreadable')
    assert.doesNotMatch(loaded.notice.reason, /file|[Cc]hoose/)
  })

  test('the series stays short however far apart the records are', () => {
    const far = [
      { ...report(1, good), weekStart: '0001-01-01' },
      { ...report(2, good), weekStart: '9999-12-27' },
      report(1, good),
      { ...report(3, good), id: 'old', weekStart: '2020-01-06' },
    ]
    const series = weeklySeries(far, TODAY)
    assert.ok(series.length <= 104)
    assert.equal(series.at(-1)!.weekStart, LAUNCH)
    assert.equal(nextUnreportedWeek(planWith(far, (p) => (p.launchDate = null)), 'start', TODAY), '2020-01-13')
  })
})

describe('5. one window for headline figures', () => {
  const plan = planWith([report(0, good), report(1, good), report(5, good)])

  test('headline, pacing and the split agree', () => {
    const { inside, outside } = splitByWindow(plan, TODAY)
    assert.deepEqual([inside.length, outside.length], [1, 2])
    const figures = headline(plan, TODAY)
    assert.equal(figures.spend, 90)
    assert.equal(figures.qualifiedLeads, 3)
    assert.equal(figures.records, 1)
    assert.equal(figures.outsideSpend, 180)
    assert.equal(pacing(plan, TODAY).spend, 90)
  })

  test('weeks before launch do not count towards widening', () => {
    const moved = planWith([report(1, good), report(2, good)], (p) => (p.launchDate = week(8)))
    assert.equal(advanceableArea(moved, TODAY), null)
  })

  test('moving the launch date says what moves', () => {
    const example = examplePlan('uk', TODAY)
    const move = launchMove(example, addDays(example.launchDate!, 35), TODAY)!
    assert.equal(move.leaving.length, 3)
    assert.equal(move.published, 12)
    assert.equal(launchMove(emptyPlan('uk'), week(2), TODAY), null)
  })
})

describe('6. ad copy', () => {
  test('is saved in the plan and survives export', () => {
    const plan = changes.adText('headline', 'Our own')(emptyPlan('uk'))
    assert.equal(plan.adCopy.headline['en-GB'], 'Our own')
    assert.ok(!isEmptyPlan(plan))
    const parsed = parsePlan(serialisePlan(plan))
    assert.ok(parsed.ok && parsed.plan.adCopy.headline['en-GB'] === 'Our own')
  })
})

describe('8. undo after deleting a week', () => {
  const start: PlanState = { plan: planWith([report(1, good), report(2, good)]), undo: null, revision: 0 }
  const remove = {
    type: 'destroy',
    label: 'Week deleted',
    change: changes.deleteReport('start-1'),
    restore: changes.restoreReport,
  } as const
  const edit = { type: 'edit', change: changes.business({ name: 'Later' }) } as const

  test('survives unrelated edits and syncs, and restores only the week', () => {
    let state = planReducer(planReducer(start, remove), edit)
    state = planReducer(state, { type: 'sync', plan: state.plan })
    assert.ok(state.undo)
    state = planReducer(state, { type: 'undo' })
    assert.equal(state.plan.business.name, 'Later')
    assert.equal(state.plan.reports.length, 2)
  })

  test('says so when the week has since been recorded again', () => {
    const again = { type: 'edit', change: changes.saveReport(report(1, { ...good, id: 'new' })) } as const
    const state = planReducer(planReducer(planReducer(start, remove), again), { type: 'undo' })
    assert.equal(state.plan.reports.length, 2)
    assert.match(state.undo!.label, /Not restored/)
  })

  test('ends when the plan is replaced elsewhere', () => {
    const state = planReducer(planReducer(start, remove), { type: 'sync', plan: { ...emptyPlan('uk'), id: 'z' } })
    assert.equal(state.undo, null)
  })
})

describe('9. the next week per area', () => {
  const london = [report(1, good), report(2, good), report(3, good), report(4, good)]

  test('a newly added area starts at the week it was added, never in the future', () => {
    const widened = planWith(london, (p) => (p.areas = { ...p.areas, current: 'region', currentSince: week(4) }))
    assert.equal(nextUnreportedWeek(widened, 'region', TODAY), week(4))
    assert.equal(nextUnreportedWeek(widened, 'start', TODAY), null)
  })

  test('nothing is proposed before launch', () => {
    assert.equal(nextUnreportedWeek(planWith([], (p) => (p.launchDate = week(8))), 'start', TODAY), null)
  })
})

describe('siblings', () => {
  test('a record without spend is named, not counted as zero', () => {
    const data = pacing(planWith([report(1, good), report(2, { qualifiedLeads: 2 })]), TODAY)
    assert.deepEqual(data.blankSpendWeeks, [2])
  })

  test('the rest of the UK is not called viable above the acquisition ceiling', () => {
    const plan = planWith([report(1, { ...good, sales: 1, revenue: 10, spend: 500 })], (p) => {
      p.areas = { ...p.areas, current: 'country', economicsConfirmed: true }
      p.budget.maxAcquisitionCost = 300
    })
    assert.ok(areaConditions(plan, 'country', TODAY).some((c) => c.id === 'acquisition' && c.state === 'unmet'))
  })

  test('a second area with no record for a finished week is listed', () => {
    const plan = planWith([report(1, good), report(2, good), report(3, good)], (p) => {
      p.areas = { ...p.areas, current: 'region', currentSince: week(2) }
    })
    const missing = nextActions(plan, TODAY).find((a) => a.id === 'report-missing')
    assert.ok(missing?.id === 'report-missing' && missing.area === 'region')
    assert.deepEqual(missing.weeks, [2, 3])
  })
})
