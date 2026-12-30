import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { MARKET_IDS, markets, type MarketId } from '../src/content/markets/index.ts'
import { perCity } from '../src/domain/budget.ts'
import { addDays, formatDate } from '../src/domain/dates.ts'
import { examplePlan } from '../src/domain/example.ts'
import {
  formatMoney,
  formatNumber,
  formatPercent,
  parseNumberInput,
  readingNote,
  toInputText,
  type NumberKind,
} from '../src/domain/format.ts'
import { advanceableArea, areaConditions } from '../src/domain/gates.ts'
import { allCityIds, cityChange, cityOptions, sampleFor, stageArea } from '../src/domain/market.ts'
import { emptyPlan, emptyReport, isEmptyPlan, STAGE_IDS, type Plan } from '../src/domain/plan.ts'
import { parsePlan, serialisePlan } from '../src/domain/validate.ts'
import { reportRows, type CsvLabels } from '../src/domain/weekly.ts'
import { drafts } from '../src/state/drafts.ts'
import { changes, initialWorkspace, workspaceReducer, type Workspace } from '../src/state/reducer.ts'
import { backupKey, loadMarket, loadPlan, saveMarket, savePlan, storageKey, type PlanStorage } from '../src/state/storage.ts'

const TODAY = '2027-02-03'

function memory(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  const storage: PlanStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  }
  return { data, storage }
}

const workspace = (market: MarketId = 'uk'): Workspace =>
  initialWorkspace(
    Object.fromEntries(MARKET_IDS.map((id) => [id, emptyPlan(id)])) as Record<MarketId, Plan>,
    market,
  )

describe('plans and markets', () => {
  test('a new plan belongs to its market, with every start city ticked', () => {
    for (const id of MARKET_IDS) {
      const plan = emptyPlan(id)
      assert.equal(plan.market, id)
      assert.ok(isEmptyPlan(plan))
      assert.equal(plan.language, markets[id].samples[0].locale)
      assert.deepEqual(plan.startCities, allCityIds(id))
    }
    assert.deepEqual(MARKET_IDS.map((id) => cityOptions(id).length), [0, 0, 12, 10])
    assert.equal(cityOptions('us').length, markets.us.maxStartCities)
    assert.equal(cityOptions('ca').length, markets.ca.maxStartCities)
  })

  test('each market is stored under its own key', () => {
    const { data, storage } = memory()
    for (const id of MARKET_IDS) savePlan(storage, { ...emptyPlan(id), launchDate: '2027-01-04' })
    assert.equal(new Set(MARKET_IDS.map(storageKey)).size, 4)
    assert.equal(data.size, 4)
    for (const id of MARKET_IDS) assert.equal(loadPlan(storage, id).plan.market, id)
  })

  test('a corrupt plan in one market leaves the others alone', () => {
    const good = { ...emptyPlan('es'), launchDate: '2027-01-04' }
    const { data, storage } = memory({ [storageKey('uk')]: '{oops', [storageKey('es')]: serialisePlan(good) })
    assert.equal(loadPlan(storage, 'uk').notice?.kind, 'unreadable')
    assert.equal(data.get(backupKey('uk')), '{oops')
    const es = loadPlan(storage, 'es')
    assert.deepEqual([es.plan, es.notice], [good, null])
    assert.equal(data.has(backupKey('es')), false)
  })

  test('a plan found under another market’s key is not taken as that market’s', () => {
    const { storage } = memory({ [storageKey('uk')]: serialisePlan(emptyPlan('us')) })
    const loaded = loadPlan(storage, 'uk')
    assert.equal(loaded.plan.market, 'uk')
    assert.equal(loaded.notice?.kind, 'unreadable')
  })

  test('the chosen market is remembered, and nonsense falls back to the UK', () => {
    const { storage } = memory()
    assert.equal(loadMarket(storage), 'uk')
    saveMarket(storage, 'ca')
    assert.equal(loadMarket(storage), 'ca')
    assert.equal(loadMarket(memory({ 'catchment.market': 'mars' }).storage), 'uk')
    assert.equal(loadMarket(null), 'uk')
  })
})

describe('switching', () => {
  const named = (name: string) => changes.business({ name })

  test('keeps every market’s plan and undo offer', () => {
    let state = workspaceReducer(workspace(), { type: 'edit', market: 'uk', change: named('London Co') })
    state = workspaceReducer(state, { type: 'destroy', market: 'uk', label: 'Cleared', change: named('') })
    state = workspaceReducer(state, { type: 'switch', market: 'us' })
    state = workspaceReducer(state, { type: 'edit', market: 'us', change: named('NY Co') })
    assert.equal(state.market, 'us')
    assert.equal(state.slots.us.plan.business.name, 'NY Co')
    assert.equal(state.slots.uk.undo?.label, 'Cleared')
    state = workspaceReducer(state, { type: 'switch', market: 'uk' })
    state = workspaceReducer(state, { type: 'undo', market: 'uk' })
    assert.equal(state.slots.uk.plan.business.name, 'London Co')
    assert.equal(state.slots.us.plan.business.name, 'NY Co')
  })

  test('a change made for one market never lands in another', () => {
    const state = workspaceReducer(workspace('es'), { type: 'edit', market: 'uk', change: named('Late') })
    assert.equal(state.slots.es.plan.business.name, '')
    assert.equal(state.slots.uk.plan.business.name, 'Late')
    const wrong = workspaceReducer(state, { type: 'edit', market: 'es', change: () => emptyPlan('us') })
    assert.equal(wrong, state)
  })

  test('drafts are held per market', () => {
    drafts.set('uk', '', 'british')
    drafts.set('us', '', 'american')
    assert.equal(drafts.get('uk', ''), 'british')
    assert.equal(drafts.get('us', ''), 'american')
    assert.equal(drafts.get('es', ''), null)
    assert.ok(drafts.clear('uk'))
    assert.equal(drafts.get('us', ''), 'american')
    drafts.clear('us')
  })

  test('an imported plan replaces only its own market and switches to it', () => {
    let state = workspaceReducer(workspace(), { type: 'edit', market: 'uk', change: named('London Co') })
    const file = { ...examplePlan('es', TODAY), id: 'new' }
    state = workspaceReducer(state, { type: 'replace', plan: file, label: 'Plan imported' })
    assert.equal(state.market, 'es')
    assert.deepEqual(state.slots.es.plan, file)
    assert.equal(state.slots.uk.plan.business.name, 'London Co')
    state = workspaceReducer(state, { type: 'undo', market: 'es' })
    assert.ok(isEmptyPlan(state.slots.es.plan))
  })

  test('reset clears only the current market', () => {
    let state = workspace('us')
    for (const market of ['uk', 'us'] as const) {
      state = workspaceReducer(state, { type: 'replace', plan: examplePlan(market, TODAY), label: 'x' })
    }
    state = workspaceReducer(state, { type: 'replace', plan: emptyPlan('us'), label: 'US plan reset' })
    assert.ok(isEmptyPlan(state.slots.us.plan))
    assert.ok(!isEmptyPlan(state.slots.uk.plan))
  })
})

describe('start cities', () => {
  const report = (area: 'start' | 'region') => ({ ...emptyReport(area, '2027-01-04', area), spend: 10 })

  test('asks for confirmation once any week is recorded', () => {
    const plan = emptyPlan('us')
    assert.equal(cityChange(plan, plan.startCities), null)
    assert.equal(cityChange(plan, []), null)
    assert.deepEqual(cityChange(plan, ['chicago'])?.weeks, 0)
    plan.reports = [report('region')]
    assert.equal(cityChange(plan, ['chicago'])?.weeks, 1)
    plan.reports = [report('start'), report('region')]
    const change = cityChange(plan, ['chicago', 'miami'])!
    assert.equal(change.weeks, 2)
    assert.equal(change.removed.length, 10)
    assert.deepEqual(change.added, [])
  })

  test('the change keeps records and keeps the cities in the market’s order', () => {
    const plan = emptyPlan('ca')
    plan.reports = [report('start')]
    const next = changes.startCities(['halifax', 'toronto', 'toronto', 'chicago'], '2027-01-06')(plan)
    assert.deepEqual(next.startCities, ['toronto', 'halifax'])
    assert.deepEqual(next.reports, plan.reports)
    assert.equal(changes.startCities([], '2027-01-06')(plan), plan)
    assert.equal(changes.startCities(['toronto'], '2027-01-06')(emptyPlan('uk')).startCities.length, 0)
  })

  test('the ceiling is averaged per city by arithmetic alone', () => {
    const budget = { ...emptyPlan('us').budget, ceiling: 2400 }
    assert.deepEqual(perCity(budget, 3), { ok: true, value: { total: 800, daily: 28.57 }, working: '' })
    assert.equal(perCity({ ...budget, ceiling: null }, 3).ok, false)
  })
})

describe('number input', () => {
  const read = (text: string, market: MarketId, kind: NumberKind = 'money') => {
    const result = parseNumberInput(text, kind, market)
    return result.ok ? result.value : 'error'
  }
  const error = (text: string, market: MarketId, kind: NumberKind = 'money') => {
    const result = parseNumberInput(text, kind, market)
    return result.ok ? '' : result.error
  }
  const reads = (market: MarketId, cases: Record<string, number>, kind?: NumberKind) => {
    for (const [text, value] of Object.entries(cases)) assert.equal(read(text, market, kind), value, `${market} ${text}`)
  }
  const refuses = (market: MarketId, cases: string[], kind?: NumberKind) => {
    for (const text of cases) assert.equal(read(text, market, kind), 'error', `${market} ${text}`)
  }

  test('UK and US: comma for thousands, dot for decimals', () => {
    reads('uk', { '£1,200': 1200, '1,200.50': 1200.5, '1200': 1200, '.5': 0.5 })
    reads('us', { '$1,200': 1200, 'US$1,200.50': 1200.5, '1200': 1200 })
    for (const market of ['uk', 'us'] as const) {
      refuses(market, ['1.200', '1.200,50', '12,50', '1 200', '€5', '1,20', '-1', '1e3', 'abc'])
      assert.match(error('1.200', market), /1,200/)
      assert.match(error('12,50', market), /12\.50/)
    }
    refuses('uk', ['$5'])
    refuses('us', ['£5'])
  })

  test('Spain: comma for decimals, dot or space for thousands', () => {
    reads('es', {
      '1.200': 1200,
      '1.200,50': 1200.5,
      '1200,5': 1200.5,
      '1 200': 1200,
      '1\u00a0200,50': 1200.5,
      '€1.200': 1200,
      '1.200 €': 1200,
      '12,50': 12.5,
      '1200': 1200,
      '1.234.567,89': 1234567.89,
    })
    refuses('es', ['12.50', '12.5', '1,200', '1,200.50', '0.500', '1.20.000', '12,345', '1.2000', '1.200 500', '£5'])
    assert.match(error('12.50', 'es'), /12,50/)
    assert.match(error('1,200', 'es'), /1\.200/)
    reads('es', { '1.200': 1200 }, 'integer')
    reads('es', { '12,5': 12.5 }, 'decimal')
    refuses('es', ['12,5'], 'integer')
  })

  test('Canada: English style, and a French decimal comma where it cannot mean thousands', () => {
    reads('ca', {
      '1,200': 1200,
      '1,200.50': 1200.5,
      'CA$1,200': 1200,
      '$12.50': 12.5,
      '12,50': 12.5,
      '12,5': 12.5,
      '1 200': 1200,
      '1 200,50 $': 1200.5,
    })
    refuses('ca', ['1.200', '1.200,50', '1,20,000', '1,200,5', '€5'])
  })

  test('a stored value is shown so that reading it back gives the same value', () => {
    for (const market of MARKET_IDS) {
      for (const n of [0, 12.5, 12.05, 1200, 1234567.89]) {
        assert.deepEqual(parseNumberInput(toInputText(n, 'money', market), 'money', market), { ok: true, value: n })
      }
    }
    assert.equal(toInputText(1200.5, 'money', 'es'), '1.200,50')
    assert.equal(toInputText(1200.5, 'money', 'us'), '1,200.50')
    assert.equal(toInputText(1200, 'integer', 'es'), '1.200')
  })

  test('text with separators is echoed back as it was understood', () => {
    assert.equal(readingNote('1200', 'money', 'uk'), null)
    assert.equal(readingNote('', 'money', 'es'), null)
    assert.equal(readingNote('12.50', 'money', 'es'), null)
    assert.equal(readingNote('1,200', 'money', 'us'), 'Read as US$1,200.')
    assert.equal(readingNote('1.200', 'money', 'es'), 'Read as 1.200\u00a0€. The dot marks thousands.')
    assert.equal(readingNote('1.200', 'integer', 'es'), 'Read as 1.200. The dot marks thousands.')
    assert.equal(readingNote('12,50', 'money', 'es'), 'Read as 12,50\u00a0€. The comma marks decimals.')
    assert.equal(readingNote('12,50', 'money', 'ca'), 'Read as CA$12.50. The comma marks decimals.')
  })
})

describe('formatting', () => {
  test('money carries its currency, labelled so the dollars cannot be confused', () => {
    assert.deepEqual(
      MARKET_IDS.map((id) => formatMoney(1200, id)),
      ['£1,200', '1.200\u00a0€', 'US$1,200', 'CA$1,200'],
    )
    assert.equal(formatMoney(31.222, 'es'), '31,22\u00a0€')
    assert.equal(formatMoney(-5, 'us'), '-US$5')
    assert.equal(formatMoney(null, 'ca'), '—')
    assert.equal(formatNumber(9800, 'es'), '9.800')
    assert.equal(formatPercent(0.125, 'es'), '12,5\u00a0%')
    assert.equal(formatPercent(0.125, 'us'), '12.5%')
  })

  test('dates are month first in the US and Canada', () => {
    const date = (market: MarketId, style: 'short' | 'long' | 'weekday') => formatDate('2027-01-04', market, style, 2027)
    assert.deepEqual(MARKET_IDS.map((id) => date(id, 'short')), ['4 Jan', '4 Jan', 'Jan 4', 'Jan 4'])
    assert.equal(date('us', 'long'), 'January 4, 2027')
    assert.equal(date('us', 'weekday'), 'Mon, Jan 4')
    assert.equal(date('uk', 'long'), '4 January 2027')
    assert.equal(formatDate('2027-01-04', 'us', 'weekday', 2026), 'Mon, Jan 4, 2027')
  })

  test('the CSV names its currency and writes numbers as that country’s spreadsheet reads them', () => {
    const same = new Proxy({}, { get: (_, key) => String(key) }) as never
    const plan = examplePlan('es', TODAY)
    plan.reports[0]!.spend = 1234.5
    const labels: CsvLabels = { week: 'Week', area: 'Area', complete: 'C', inWindow: 'W', yes: 'Yes', no: 'No', currency: 'Currency', areas: same, fields: same, metrics: same, notes: same }
    const [header, row] = reportRows(plan, labels, TODAY)
    assert.equal(row![header!.indexOf('Currency')], 'EUR')
    assert.equal(row![header!.indexOf('spend')], '1234,5')
  })
})

describe('gates in every market', () => {
  for (const id of MARKET_IDS) {
    test(markets[id].country, () => {
      const plan = examplePlan(id, TODAY)
      assert.equal(advanceableArea(plan, TODAY), 'region')
      plan.areas.current = 'region'
      plan.reports = plan.reports.map((r) => ({ ...r, area: 'region' }))
      plan.areas.capacityConfirmed = true
      assert.equal(advanceableArea(plan, TODAY), 'country')
      plan.areas.economicsConfirmed = true
      assert.deepEqual(areaConditions(plan, 'country', TODAY).map((c) => c.state), ['met', 'met'])

      plan.budget.targetCostPerQualifiedLead = 1
      const unmet = areaConditions(plan, 'region', TODAY).find((c) => c.id === 'cost')!
      assert.equal(unmet.state, 'unmet')
      assert.ok(unmet.label.includes(stageArea(id, 'region').inSentence))
      assert.ok(unmet.detail.includes(formatMoney(1, id)))
    })
  }

  test('stage names come from the market', () => {
    assert.deepEqual(STAGE_IDS.map((s) => stageArea('uk', s).name), ['London', 'South East', 'Rest of the UK'])
    assert.equal(stageArea('es', 'region').name, 'Centro region')
    assert.equal(stageArea('us', 'start').name, 'Your cities')
    assert.equal(stageArea('ca', 'region').name, 'Home provinces')
  })
})

describe('examples', () => {
  test('are built from the market and survive a round trip', () => {
    for (const id of MARKET_IDS) {
      const plan = examplePlan(id, TODAY)
      assert.equal(plan.market, id)
      assert.deepEqual(plan.business, markets[id].example.business)
      assert.deepEqual(plan.startCities, markets[id].example.startCities)
      assert.equal(plan.reports[2]!.weekStart, addDays(plan.launchDate!, 14))
      assert.deepEqual(parsePlan(serialisePlan(plan)), { ok: true, plan })
    }
    assert.deepEqual(examplePlan('us', TODAY).startCities, ['new-york', 'los-angeles', 'chicago'])
  })

  test('the Canadian sample can be read in French', () => {
    const plan = examplePlan('ca', TODAY)
    assert.equal(sampleFor(plan).locale, 'en-CA')
    plan.language = 'fr-CA'
    assert.equal(sampleFor(plan).locale, 'fr-CA')
    assert.deepEqual(parsePlan(serialisePlan(plan)), { ok: true, plan })
  })
})

describe('validation', () => {
  const rejects = (market: MarketId, change: (file: any) => void, mention: RegExp) => {
    const file = JSON.parse(serialisePlan(examplePlan(market, TODAY)))
    change(file)
    const result = parsePlan(JSON.stringify(file))
    assert.ok(!result.ok, String(mention))
    assert.match(result.error, mention)
  }

  test('refuses an unknown or missing market', () => {
    rejects('uk', (f) => (f.market = 'fr'), /country/i)
    rejects('uk', (f) => (f.market = '__proto__'), /country/i)
    rejects('uk', (f) => delete f.market, /country/i)
  })

  test('refuses unknown, repeated, missing or misplaced start cities', () => {
    rejects('us', (f) => (f.startCities = []), /at least one/i)
    rejects('us', (f) => (f.startCities = ['toronto']), /cit/i)
    rejects('us', (f) => (f.startCities = ['chicago', 'chicago']), /cit/i)
    rejects('ca', (f) => (f.startCities = 'toronto'), /cit/i)
    rejects('ca', (f) => delete f.startCities, /cit/i)
    rejects('uk', (f) => (f.startCities = ['london']), /cit/i)
  })

  test('refuses a sample language the market does not have, and unknown stage ids', () => {
    rejects('us', (f) => (f.language = 'fr-CA'), /language/i)
    rejects('uk', (f) => (f.areas.current = 'london'), /current area/i)
    rejects('us', (f) => (f.reports[0].area = 'uk'), /area/i)
  })

  test('words problems with the file’s own stage names and dates', () => {
    rejects('us', (f) => (f.reports[0].leads = 1.5), /Week of [A-Z][a-z]{2} \d/)
    rejects('es', (f) => (f.areas.current = 'x'), /Centro region/)
  })
})
