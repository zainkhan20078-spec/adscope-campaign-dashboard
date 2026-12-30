import assert from 'node:assert/strict'
import { test } from 'node:test'
import { examplePlan } from '../src/domain/example.ts'
import { emptyPlan } from '../src/domain/plan.ts'
import { currentPlanWeek, dueState, matchesFilter, postCounts, schedule, weekSpan } from '../src/domain/schedule.ts'

test('a post is due on its day and overdue after it, until published', () => {
  assert.equal(dueState('2027-01-04', 'drafted', '2027-01-03'), null)
  assert.equal(dueState('2027-01-04', 'drafted', '2027-01-04'), 'today')
  assert.equal(dueState('2027-01-04', 'scheduled', '2027-01-05'), 'overdue')
  assert.equal(dueState('2027-01-04', 'published', '2027-01-05'), null)
  assert.equal(dueState(null, 'idea', '2027-01-05'), null)
})

test('without a launch date nothing is dated or overdue', () => {
  const plan = emptyPlan('uk')
  assert.equal(schedule(plan, '2027-01-04')['w1-mon'].date, null)
  assert.deepEqual(postCounts(plan, '2027-01-04'), {
    all: 16, idea: 16, drafted: 0, approved: 0, scheduled: 0, published: 0, overdue: 0,
  })
  assert.equal(currentPlanWeek(null, '2027-01-04'), null)
})

test('counts and the current week follow today', () => {
  const plan = examplePlan('uk', '2027-01-27')
  const counts = postCounts(plan, '2027-01-27')
  assert.equal(counts.published, 12)
  assert.equal(counts.scheduled, 1)
  assert.equal(counts.drafted, 3)
  // Week 4: Monday and paid have passed, Wednesday is today.
  assert.equal(counts.overdue, 2)
  assert.equal(currentPlanWeek(plan.launchDate, '2027-01-31'), 4)
  assert.equal(currentPlanWeek(plan.launchDate, '2027-02-01'), null)
  assert.deepEqual(weekSpan('2027-01-04', 2), ['2027-01-11', '2027-01-17'])
  assert.ok(matchesFilter('overdue', 'drafted', 'overdue'))
  assert.ok(!matchesFilter('overdue', 'drafted', 'today'))
})
