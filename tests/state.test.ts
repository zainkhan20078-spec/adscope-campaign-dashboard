import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { emptyPlan, emptyReport } from '../src/domain/plan.ts'
import { serialisePlan } from '../src/domain/validate.ts'
import { toCsv } from '../src/lib/download.ts'
import { changes, planReducer, type PlanState } from '../src/state/reducer.ts'
import { backupKey, loadPlan, savePlan, storageKey, type PlanStorage } from '../src/state/storage.ts'

function memory(initial: Record<string, string> = {}, full = false) {
  const data = new Map(Object.entries(initial))
  const storage: PlanStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      if (full) throw new Error('QuotaExceededError')
      data.set(key, value)
    },
  }
  return { data, storage }
}

describe('storage', () => {
  test('starts empty without writing anything', () => {
    const { data, storage } = memory()
    assert.deepEqual(loadPlan(storage, 'uk'), { plan: emptyPlan('uk'), notice: null, canSave: true })
    assert.equal(data.size, 0)
  })

  test('loads what was saved', () => {
    const { storage } = memory()
    const plan = { ...emptyPlan('uk'), launchDate: '2027-01-04' }
    assert.ok(savePlan(storage, plan))
    assert.deepEqual(loadPlan(storage, 'uk').plan, plan)
  })

  test('keeps unreadable text under a backup key and says why', () => {
    const { data, storage } = memory({ [storageKey('uk')]: '{oops' })
    const loaded = loadPlan(storage, 'uk')
    assert.deepEqual(loaded.plan, emptyPlan('uk'))
    assert.equal(loaded.notice?.kind, 'unreadable')
    assert.ok(loaded.canSave)
    assert.equal(data.get(backupKey('uk')), '{oops')
    assert.equal(data.get(storageKey('uk')), '{oops')
  })

  test('does not overwrite unreadable text that could not be backed up', () => {
    const loaded = loadPlan(memory({ [storageKey('uk')]: '{oops' }, true).storage, 'uk')
    assert.equal(loaded.canSave, false)
    assert.ok(loaded.notice?.kind === 'unreadable' && !loaded.notice.backedUp)
  })

  test('works in memory when storage is blocked or full', () => {
    const blocked: PlanStorage = {
      getItem: () => {
        throw new Error('SecurityError')
      },
      setItem: () => {},
    }
    for (const storage of [null, blocked]) {
      assert.deepEqual(loadPlan(storage, 'uk'), { plan: emptyPlan('uk'), notice: { kind: 'unavailable' }, canSave: false })
    }
    assert.equal(savePlan(memory({}, true).storage, emptyPlan('uk')), false)
    assert.equal(savePlan(null, emptyPlan('uk')), false)
  })

  test('a saved plan is the exported text', () => {
    const { data, storage } = memory()
    savePlan(storage, emptyPlan('uk'))
    assert.equal(data.get(storageKey('uk')), serialisePlan(emptyPlan('uk')))
  })
})

describe('changes and undo', () => {
  const start: PlanState = { plan: emptyPlan('uk'), undo: null, revision: 0 }
  const week = { ...emptyReport('a', '2027-01-06', 'start'), spend: 10 }
  const saved = planReducer(start, { type: 'edit', change: changes.saveReport(week) })
  const remove = { type: 'destroy', label: 'Week deleted', change: changes.deleteReport('a') } as const

  test('a launch date and a report week snap to Monday', () => {
    assert.equal(changes.launchDate('2027-01-10')(emptyPlan('uk')).launchDate, '2027-01-04')
    assert.equal(saved.plan.reports[0]!.weekStart, '2027-01-04')
  })

  test('moving area records the week of the move', () => {
    const moved = changes.moveArea('region', '2027-01-07')(emptyPlan('uk'))
    assert.deepEqual([moved.areas.current, moved.areas.currentSince], ['region', '2027-01-04'])
  })

  test('a second report for the same week and area is refused', () => {
    const second = changes.saveReport({ ...week, id: 'b' })
    assert.equal(planReducer(saved, { type: 'edit', change: second }), saved)
    const replaced = changes.saveReport({ ...saved.plan.reports[0]!, spend: 20 })(saved.plan)
    assert.deepEqual(replaced.reports.map((r) => r.spend), [20])
  })

  test('a destructive change can be undone', () => {
    const removed = planReducer(saved, remove)
    assert.equal(removed.plan.reports.length, 0)
    assert.equal(removed.undo?.label, 'Week deleted')
    const undone = planReducer(removed, { type: 'undo' })
    assert.deepEqual(undone.plan, saved.plan)
    assert.equal(undone.undo, null)
    assert.ok(undone.revision > removed.revision)
  })

  test('a later change ends the chance to undo, so it cannot be lost', () => {
    const edited = planReducer(planReducer(saved, remove), { type: 'edit', change: changes.business({ name: 'New' }) })
    assert.equal(edited.undo, null)
    assert.equal(planReducer(edited, { type: 'undo' }), edited)
  })

  test('removing something that is not there changes nothing', () => {
    assert.equal(planReducer(start, remove), start)
  })
})

test('CSV quotes every field and defuses spreadsheet formulas', () => {
  assert.equal(toCsv([['a,b', 'say "hi"'], ['line\nbreak', '']]), '"a,b","say ""hi"""\r\n"line\nbreak",""')
  assert.equal(toCsv([['=1+1', '@x', 'a=b']]), '"\'=1+1","\'@x","a=b"')
})
