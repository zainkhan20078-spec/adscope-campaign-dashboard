import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { mapLabel } from '../src/content/areas.ts'
import { markets } from '../src/content/markets/index.ts'
import { formatDate } from '../src/domain/dates.ts'
import { parseNumberInput } from '../src/domain/format.ts'
import { shownText } from '../src/domain/market.ts'
import { emptyPlan } from '../src/domain/plan.ts'
import { parsePlan, serialisePlan } from '../src/domain/validate.ts'
import { drafts, hasUnsavedWork } from '../src/state/drafts.ts'
import { changes } from '../src/state/reducer.ts'

const french = (plan: ReturnType<typeof emptyPlan>) => changes.language('fr-CA')(plan)

describe('text the reader has written', () => {
  test('is kept for each sample language, never shared between them', () => {
    let plan = emptyPlan('ca')
    plan = changes.adText('headline', 'My English headline')(plan)
    plan = changes.postText('w1-mon', 'My English post')(plan)
    plan = french(plan)
    assert.equal(shownText(plan, plan.adCopy.headline, 'Titre', 'Title').text, 'Titre')
    assert.equal(shownText(plan, plan.posts['w1-mon'].text, 'Billet', 'Post').edited, false)
    plan = changes.adText('headline', 'Mon titre')(plan)
    plan = changes.postText('w1-mon', 'Mon billet')(plan)
    assert.deepEqual(plan.adCopy.headline, { 'en-CA': 'My English headline', 'fr-CA': 'Mon titre' })
    plan = changes.adText('headline', null)(plan)
    assert.deepEqual(plan.adCopy.headline, { 'en-CA': 'My English headline' })
    assert.deepEqual(plan.posts['w1-mon'].text, { 'en-CA': 'My English post', 'fr-CA': 'Mon billet' })
  })

  test('status and owner stay shared by the post', () => {
    const plan = changes.post('w1-mon', { owner: 'Sam', status: 'approved' })(emptyPlan('ca'))
    assert.equal(french(plan).posts['w1-mon'].owner, 'Sam')
    assert.equal(french(plan).posts['w1-mon'].status, 'approved')
  })

  test('survives export and import, and is checked', () => {
    let plan = changes.adText('body', 'English')(emptyPlan('ca'))
    plan = changes.postText('w2-fri', 'Français')(french(plan))
    const back = parsePlan(serialisePlan(plan))
    assert.ok(back.ok)
    assert.deepEqual(back.plan, plan)
    for (const wrong of ['text', null, { 'es-ES': 'x' }, { 'en-CA': 4 }, { 'en-CA': 'x'.repeat(5001) }]) {
      for (const at of ['post', 'ad'] as const) {
        const file = JSON.parse(serialisePlan(plan))
        if (at === 'post') file.posts['w1-mon'].text = wrong
        else file.adCopy.headline = wrong
        assert.equal(parsePlan(JSON.stringify(file)).ok, false, `${at} ${JSON.stringify(wrong)?.slice(0, 30)}`)
      }
    }
  })

  test('the English meaning goes with the sample only, not with edited text', () => {
    const plan = french(emptyPlan('ca'))
    assert.deepEqual(shownText(plan, {}, 'Bonjour', 'Hello'), { text: 'Bonjour', edited: false, lang: 'fr-CA', meaning: 'Hello' })
    assert.deepEqual(shownText(plan, { 'fr-CA': 'Salut' }, 'Bonjour', 'Hello'), { text: 'Salut', edited: true, lang: undefined, meaning: undefined })
  })
})

describe('wording in the US and Canada plans', () => {
  // Spellings and phrases that neither American nor Canadian readers would write.
  const british = /\b(enquir\w*|tick(ed|s|ing)?|unticked?|authoris\w*|organis\w*|optimis\w*|recognis\w*|analys(e|ed|ing)|apologis\w*|minimis\w*|maximis\w*|prioritis\w*|summaris\w*|customis\w*|personalis\w*|localis\w*|realis\w*|towards|whilst|amongst|learnt|programme\w*|working days?|fortnight|per cent|colour\w*)\b/i
  // Fine in Canada, British to an American.
  const notAmerican = /\b(behaviour\w*|neighbour\w*|centres?|labelled|cancelled|favour\w*|licence\w*|judgement|catalogue|modelling|travelled)\b/i

  const literals = (path: string) => {
    const code = readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8')
      .replace(/\/\*[\s\S]*?\*\/|(?<![:\\])\/\/.*/g, '')
      .replace(/^import .*$/gm, '')
      // What is interpolated into a string is code, not wording.
      .replace(/\$\{[^{}]*\}/g, ' ')
    return [...code.matchAll(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|(?<=>)[^<>{}=;()]+(?=<)/g)].map((m) => m[0])
  }
  const files = (dir: string): string[] =>
    readdirSync(new URL(`../src/${dir}`, import.meta.url), { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? files(`${dir}${entry.name}/`) : [`${dir}${entry.name}`],
    )
  const find = (paths: string[], pattern: RegExp) =>
    paths.flatMap((path) => literals(path).filter((text) => pattern.test(text)).map((text) => `${path}: ${text.slice(0, 90)}`))

  /** Every string of a market that its readers see in English: French samples and source titles are left out. */
  const own = (value: unknown, key = ''): string[] => {
    if (typeof value === 'string') return [value]
    if (!value || typeof value !== 'object' || key === 'sources') return []
    const french = (value as { locale?: string }).locale === 'fr-CA'
    return Object.entries(value)
      .filter(([k]) => !french || k === 'gloss' || k === 'name')
      .flatMap(([k, v]) => own(v, k))
  }

  test('wording every market shares is neutral', () => {
    const shared = files('').filter((path) => /\.tsx?$/.test(path) && !path.startsWith('content/markets/'))
    assert.deepEqual([...find(shared, british), ...find(shared, notAmerican)], [])
  })

  test('the two markets’ own wording is theirs', () => {
    assert.deepEqual(own(markets.us).filter((text) => british.test(text) || notAmerican.test(text)), [])
    assert.deepEqual(own(markets.ca).filter((text) => british.test(text)), [])
  })

  test('American and Canadian dates keep the comma after the weekday', () => {
    assert.equal(formatDate('2026-12-07', 'us', 'weekday', 2026), 'Mon, Dec 7')
    assert.equal(formatDate('2026-12-07', 'ca', 'weekday', 2026), 'Mon, Dec 7')
    assert.equal(formatDate('2026-12-07', 'uk', 'weekday', 2026), 'Mon 7 Dec')
  })
})

describe('Canadian English artwork', () => {
  test('is its own, described as in creatives/alt.json', () => {
    const alt = JSON.parse(readFileSync(new URL('../creatives/alt.json', import.meta.url), 'utf8'))
    const [english] = markets.ca.samples
    assert.deepEqual(english.artwork.map((a) => a.file), ['ca-en-a', 'ca-en-b'])
    for (const art of english.artwork) {
      assert.equal(art.alt, alt[`${art.file}.png`])
      assert.ok(existsSync(new URL(`../public/creative-assets/${art.file}.png`, import.meta.url)))
    }
  })
})

describe('Quebec money formats', () => {
  test('are read, with any kind of space', () => {
    for (const text of ['2 000 $ CA', '$ CA 2000', '2 000 $', '2\u00a0000\u00a0$\u00a0CA', '2\u202f000 $', 'CA$2,000', 'C$ 2000', '$2000']) {
      assert.deepEqual(parseNumberInput(text, 'money', 'ca'), { ok: true, value: 2000 }, text)
    }
    assert.deepEqual(parseNumberInput('2 000,50 $ CA', 'money', 'ca'), { ok: true, value: 2000.5 })
    assert.equal(parseNumberInput('2 000 CA', 'money', 'ca').ok, false)
  })
})

describe('the map in words', () => {
  test('speaks of one home province or state where there is only one', () => {
    assert.match(mapLabel('ca', 'region', ['Toronto']), /Toronto and its home province highlighted/)
    assert.match(mapLabel('ca', 'region', ['Toronto', 'Ottawa']), /their home province highlighted/)
    assert.match(mapLabel('ca', 'region', ['Toronto', 'Montréal']), /their home provinces highlighted/)
    assert.match(mapLabel('us', 'region', ['Chicago']), /Chicago and its home state highlighted/)
  })
})

describe('an unapplied city change', () => {
  test('is kept for its plan until the saved cities change', () => {
    drafts.cities.set('us', 'p1', 'a,b', ['a'])
    assert.ok(hasUnsavedWork())
    assert.deepEqual(drafts.cities.get('us', 'p1', 'a,b'), ['a'])
    assert.equal(drafts.cities.get('us', 'p2', 'a,b'), null)
    assert.equal(drafts.cities.get('us', 'p1', 'b'), null)
    drafts.cities.clear('us')
    assert.equal(hasUnsavedWork(), false)
  })
})
