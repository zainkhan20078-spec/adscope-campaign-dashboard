import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { addDays } from '../src/domain/dates.ts'
import { examplePlan } from '../src/domain/example.ts'
import { headline, nextActions, planPosition, type NextAction } from '../src/domain/overview.ts'
import { CHECKLIST_IDS, emptyPlan, emptyReport, POST_IDS, type Plan } from '../src/domain/plan.ts'
import { overduePosts, postCounts } from '../src/domain/schedule.ts'

const LAUNCH = '2027-01-04'
const day = (n: number) => addDays(LAUNCH, n)
/** The example business, launched on LAUNCH and read on the Wednesday of week 4. */
const TODAY = day(23)
const example = (change: (plan: Plan) => void = () => {}) => {
  const plan = examplePlan('uk', TODAY)
  change(plan)
  return plan
}
const ids = (plan: Plan, today = TODAY) => nextActions(plan, today).map((a) => a.id)
const find = (plan: Plan, id: NextAction['id'], today = TODAY) =>
  nextActions(plan, today).find((a) => a.id === id) as
    | { count?: number; weeks?: number[]; first?: string; over?: number; spend?: number }
    | undefined

describe('plan position', () => {
  test('counts to the start, through the four weeks and after the end', () => {
    assert.deepEqual(planPosition(null, TODAY), { kind: 'unset' })
    assert.deepEqual(planPosition(LAUNCH, day(-6)), { kind: 'before', days: 6, start: LAUNCH })
    for (const [n, week] of [[0, 1], [6, 1], [7, 2], [27, 4]] as const) {
      const position = planPosition(LAUNCH, day(n))
      assert.equal(position.kind === 'running' && position.week, week, `day ${n}`)
    }
    assert.deepEqual(planPosition(LAUNCH, day(30)), { kind: 'ended', days: 3, end: day(27) })
  })
})

describe('next actions', () => {
  test('an empty plan asks for limits, the business, a date and owners', () => {
    assert.deepEqual(ids(emptyPlan('uk')), ['limits', 'business', 'launch-date', 'setup-unowned'])
  })

  test('the example is ready to widen and has posts coming up', () => {
    assert.ok(ids(example()).includes('widen'))
    const due = find(example(), 'posts-due')
    // Wednesday of week 4: that day's and Friday's posts are drafted, Monday's is scheduled, the paid action has passed.
    assert.equal(due?.first, day(23))
    assert.equal(due?.count, 2)
    // Monday's scheduled post and the paid action are both past their date.
    assert.equal(find(example(), 'posts-late')?.count, 2)
  })

  test('the overview and the calendar count late posts with the same function', () => {
    const statuses = ['idea', 'drafted', 'approved', 'scheduled', 'published'] as const
    for (const offset of [0, 1, 7, 12, 27, 40]) {
      const plan = example((p) => POST_IDS.forEach((id, i) => (p.posts[id].status = statuses[(i + offset) % 5]!)))
      const late = overduePosts(plan, day(offset)).length
      assert.equal(postCounts(plan, day(offset)).overdue, late, `calendar, day ${offset}`)
      assert.equal(find(plan, 'posts-late', day(offset))?.count ?? 0, late, `overview, day ${offset}`)
    }
  })

  test('a scheduled post past its date is late until marked published', () => {
    const plan = example((p) => (p.posts['w4-paid'].status = 'published'))
    assert.deepEqual(overduePosts(plan, TODAY), ['w4-mon'])
    plan.posts['w4-mon'].status = 'published'
    assert.deepEqual(overduePosts(plan, TODAY), [])
  })

  test('there is nothing to do once everything is in order', () => {
    const plan = example((p) => {
      p.areas.current = 'country'
      p.areas.economicsConfirmed = true
      for (const id of POST_IDS) p.posts[id].status = 'published'
    })
    assert.deepEqual(ids(plan), [])
  })

  test('tracking is offered for confirmation once its test is ticked', () => {
    const plan = example((p) => (p.areas.trackingConfirmed = false))
    assert.ok(ids(plan).includes('confirm-tracking'))
    plan.checklist.tracking.done = false
    assert.ok(!ids(plan).includes('confirm-tracking'))
  })

  test('overspend comes first and the daily cap is checked', () => {
    const plan = example((p) => {
      p.budget.ceiling = 800
      p.budget.dailyCap = 39
    })
    assert.deepEqual(ids(plan).slice(0, 2), ['over-ceiling', 'over-daily-cap'])
    assert.equal(find(plan, 'over-ceiling')?.over, 17)
    assert.deepEqual(find(plan, 'over-daily-cap')?.weeks, [2, 3])
  })

  test('finished weeks without a record, or with an unfinished one, are listed', () => {
    const plan = example((p) => {
      p.reports = p.reports.slice(0, 2)
      p.reports[1]!.complete = false
    })
    assert.deepEqual(find(plan, 'report-missing')?.weeks, [3])
    assert.deepEqual(find(plan, 'report-incomplete')?.weeks, [2])
    assert.equal(find(plan, 'report-missing', day(20)), undefined)
  })

  test('overdue items are counted apart from other open items', () => {
    const plan = example((p) => {
      for (const id of CHECKLIST_IDS) p.checklist[id].done = false
      p.checklist.offer.due = day(-10)
      p.checklist.budget.due = day(40)
      p.checklist.access.due = null
    })
    const overdue = find(plan, 'setup-overdue')!.count!
    assert.equal(overdue + find(plan, 'setup-open')!.count!, CHECKLIST_IDS.length)
    assert.equal(find(plan, 'setup-open', day(-20)), undefined)
  })

  test('spend without a qualified lead prompts a look', () => {
    const plan = example((p) => {
      p.reports.push({ ...emptyReport('w4', day(21), 'start'), spend: 80, qualifiedLeads: 0, complete: true })
    })
    assert.equal(find(plan, 'diagnostic', day(28))?.spend, 80)
  })

  test('capacity and economics are offered for confirmation only when the figures are in', () => {
    const uk = example((p) => (p.areas.current = 'country'))
    assert.ok(ids(uk).includes('confirm-economics'))
    const southEast = example((p) => (p.areas.current = 'region'))
    assert.ok(!ids(southEast).includes('confirm-capacity'))
    southEast.reports = southEast.reports.map((r) => ({ ...r, area: 'region' }))
    assert.ok(ids(southEast).includes('confirm-capacity'))
  })
})

describe('headline figures', () => {
  test('are calculated from the records and say how many stand behind them', () => {
    const figures = headline(example(), TODAY)
    assert.equal(figures.spend, 817)
    assert.equal(figures.qualifiedLeads, 25)
    assert.equal(figures.cost, 32.68)
    assert.equal(figures.overTarget, false)
    assert.equal(figures.costRecords, 3)
  })

  test('are missing, not zero, when nothing is recorded', () => {
    const figures = headline(emptyPlan('uk'), TODAY)
    assert.deepEqual([figures.spend, figures.qualifiedLeads, figures.cost, figures.roas], [null, null, null, null])
  })
})
