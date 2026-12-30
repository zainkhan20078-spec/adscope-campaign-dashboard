import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  averagePerDay,
  budgetWarnings,
  capOverPlan,
  investigationSpend,
  leadsAtTarget,
  leadToSaleRate,
  testSplit,
  type Result,
} from '../src/domain/budget.ts'
import { checklistProgress, itemState } from '../src/domain/checklist.ts'
import { pacing } from '../src/domain/metrics.ts'
import { pacingNotes } from '../src/domain/pacingNotes.ts'
import { emptyPlan, emptyReport, type Budget } from '../src/domain/plan.ts'

const budget = (patch: Partial<Budget> = {}): Budget => ({ ...emptyPlan('uk').budget, ...patch })
const full = budget({ ceiling: 1200, dailyCap: 45, targetCostPerQualifiedLead: 35, maxAcquisitionCost: 150 })

const value = <T>(result: Result<T>): T => {
  assert.ok(result.ok)
  return result.value
}
const ids = (b: Budget) => budgetWarnings(b, 'uk').map((w) => w.id)

test('budget consequences are arithmetic on the inputs', () => {
  assert.equal(value(averagePerDay(full, 'uk')), 42.86)
  assert.deepEqual(value(capOverPlan(full, 'uk')), { total: 1260, exceedsCeiling: true, reachedOnDay: 27 })
  assert.deepEqual(value(testSplit(full, 'uk')), { main: 960, challenger: 240 })
  assert.equal(value(leadsAtTarget(full, 'uk')), 34)
  assert.equal(value(leadToSaleRate(full, 'uk')), 35 / 150)
  assert.equal(value(investigationSpend(full, 'uk')), 70)
  assert.deepEqual(budgetWarnings(full, 'uk'), [])
})

test('a cap that fits the ceiling exactly does not exceed it', () => {
  assert.deepEqual(value(capOverPlan(budget({ ceiling: 1120, dailyCap: 40 }), 'uk')), {
    total: 1120,
    exceedsCeiling: false,
    reachedOnDay: null,
  })
})

test('leads at target are not lost to binary rounding', () => {
  assert.equal(value(leadsAtTarget(budget({ ceiling: 0.3, targetCostPerQualifiedLead: 0.1 }), 'uk')), 3)
})

test('each figure says which input it needs', () => {
  const none = budget()
  for (const result of [averagePerDay, capOverPlan, testSplit, leadsAtTarget, leadToSaleRate, investigationSpend]) {
    const out = result(none, 'uk')
    assert.ok(!out.ok && out.needs.startsWith('Enter'))
  }
  const noTarget = leadToSaleRate(budget({ maxAcquisitionCost: 100 }), 'uk')
  assert.ok(!noTarget.ok && noTarget.needs === 'Enter a target cost per qualified lead.')
})

test('contradictions are named', () => {
  assert.deepEqual(ids(budget({ ceiling: 100, dailyCap: 150 })), ['cap-over-ceiling'])
  assert.deepEqual(ids(budget({ targetCostPerQualifiedLead: 200, maxAcquisitionCost: 100 })), ['target-over-acquisition'])
  assert.ok(!leadToSaleRate(budget({ targetCostPerQualifiedLead: 200, maxAcquisitionCost: 100 }), 'uk').ok)
  assert.deepEqual(ids(budget({ ceiling: 50, targetCostPerQualifiedLead: 30, maxAcquisitionCost: 60 })), [
    'target-over-ceiling',
    'acquisition-over-ceiling',
  ])
  assert.deepEqual(ids(budget({ ceiling: 0, targetCostPerQualifiedLead: 0, mainShare: 20 })), [
    'zero-ceiling',
    'zero-target',
    'share',
  ])
  assert.ok(!leadsAtTarget(budget({ ceiling: 100, targetCostPerQualifiedLead: 0 }), 'uk').ok)
})

test('an item is overdue only after its due date and until it is done', () => {
  const entry = { done: false, owner: '', due: '2027-01-04' }
  assert.equal(itemState(entry, '2027-01-04'), 'open')
  assert.equal(itemState(entry, '2027-01-05'), 'overdue')
  assert.equal(itemState({ ...entry, done: true }, '2027-01-05'), 'done')
  assert.equal(itemState({ ...entry, due: null }, '2027-01-05'), 'open')

  const plan = emptyPlan('uk')
  plan.checklist.offer = { ...entry, done: true }
  plan.checklist.budget = entry
  assert.deepEqual(checklistProgress(plan.checklist, '2027-02-01'), { total: 8, done: 1, overdue: 1 })
})

test('pacing notes name the weeks that need a second look', () => {
  const plan = emptyPlan('uk')
  plan.launchDate = '2027-01-04'
  plan.budget = budget({ ceiling: 100, dailyCap: 10 })
  assert.deepEqual(pacingNotes(pacing(plan, '2027-01-04'), 'uk'), [])

  plan.reports = [{ ...emptyReport('a', '2027-01-04', 'start'), spend: 120 }]
  assert.deepEqual(pacingNotes(pacing(plan, '2027-01-19'), 'uk'), [
    'Recorded spend is over the ceiling. Pause and get approval before spending more.',
    'Week 1 spent more than seven days at the daily cap.',
    'Week 2 finished with no spend recorded.',
  ])
})
