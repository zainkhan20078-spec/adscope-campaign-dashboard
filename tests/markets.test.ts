import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { legalDisclaimer, MARKET_IDS, markets, type SampleCopy } from '../src/content/markets/index.ts'
import { allCityIds } from '../src/domain/market.ts'
import { COUNT_FIELDS, MONEY_FIELDS, POST_IDS } from '../src/domain/plan.ts'

const filled = (text: string, where: string) => assert.ok(text.trim() === text && text.length > 0, where)

/** Every string of a sample with its path, after checking the sample has every part. */
function strings(copy: SampleCopy, where: string): [string, string][] {
  assert.deepEqual(Object.keys(copy).sort(), ['ad', 'calendar', 'carousel', 'video'], where)
  assert.deepEqual(Object.keys(copy.ad).sort(), ['body', 'cta', 'headline', 'tagline'], where)
  assert.deepEqual(Object.keys(copy.calendar).sort(), [...POST_IDS].sort(), where)
  assert.equal(copy.carousel.length, 5, where)
  assert.equal(copy.video.length, 4, where)
  return Object.entries(copy).flatMap(([part, values]) =>
    Object.entries(values as Record<string, string>).map(([key, text]): [string, string] => {
      filled(text, `${where} ${part}.${key}`)
      return [`${where} ${part}.${key}`, text]
    }),
  )
}

test('there are four markets with their own currencies and sample languages', () => {
  assert.deepEqual(Object.keys(markets), [...MARKET_IDS])
  const summary = MARKET_IDS.map((id) => {
    const m = markets[id]
    return [m.id, m.currency, m.maxStartCities, m.samples.map((s) => s.locale).join()]
  })
  assert.deepEqual(summary, [
    ['uk', 'GBP', 1, 'en-GB'],
    ['es', 'EUR', 1, 'es-ES'],
    ['us', 'USD', 12, 'en-US'],
    ['ca', 'CAD', 10, 'en-CA,fr-CA'],
  ])
  filled(legalDisclaimer, 'disclaimer')
})

for (const id of MARKET_IDS) {
  const market = markets[id]

  describe(market.country, () => {
    test('locales work and three stages are named', () => {
      for (const tag of Object.values(market.locales)) assert.deepEqual(Intl.NumberFormat.supportedLocalesOf(tag), [tag])
      assert.match(market.locales.date, /^en-/)
      assert.equal(market.stages.length, 3)
      for (const stage of market.stages) for (const text of Object.values(stage)) filled(text, stage.name)
    })

    test('every sample is complete, and every non-English string has a gloss', () => {
      for (const sample of market.samples) {
        const copy = strings(sample.copy, sample.locale)
        if (sample.locale.startsWith('en-')) assert.equal(sample.gloss, null)
        else {
          assert.ok(sample.gloss, `${sample.locale} needs a gloss`)
          assert.equal(strings(sample.gloss, `${sample.locale} gloss`).length, copy.length)
        }
      }
    })

    test('punctuation suits the language', () => {
      for (const sample of market.samples) {
        for (const [where, text] of strings(sample.copy, sample.locale)) {
          const count = (mark: string) => text.split(mark).length - 1
          if (sample.locale === 'es-ES') {
            assert.equal(count('¿'), count('?'), where)
            assert.equal(count('¡'), count('!'), where)
            assert.equal(count('«'), count('»'), where)
          }
          if (sample.locale === 'fr-CA') {
            assert.equal(count('«'), count('«\u00a0'), where)
            assert.equal(count('»'), count('\u00a0»'), where)
            assert.equal(count(':'), count('\u00a0:'), where)
            assert.doesNotMatch(text, /\s[;?!]/, where)
          }
        }
      }
    })

    test('the example figures are consistent', () => {
      const { business, startCities, budget, fee, weeks } = market.example
      assert.match(business.name, /^Example /)
      for (const text of Object.values(business)) filled(text, 'business')
      // One named area needs no list of cities; several cities need at least one, by id.
      if (market.maxStartCities === 1) assert.deepEqual(startCities, [])
      else assert.ok(startCities.length >= 1 && startCities.every((city) => allCityIds(market.id).includes(city)))
      assert.ok(business.offer.includes(`${market.currencyLabel}${fee}`))

      const { ceiling, dailyCap, targetCostPerQualifiedLead: target, maxAcquisitionCost, mainShare } = budget
      assert.ok(ceiling !== null && dailyCap !== null && target !== null && maxAcquisitionCost !== null)
      assert.ok(mainShare > 0 && mainShare < 100)

      assert.equal(weeks.length, 3)
      let spend = 0
      let sales = 0
      for (const [index, { values, notes }] of weeks.entries()) {
        const where = `week ${index + 1}`
        for (const text of Object.values(notes)) filled(text, where)
        for (const field of [...MONEY_FIELDS, ...COUNT_FIELDS]) assert.ok((values[field] ?? -1) >= 0, `${where} ${field}`)
        const v = values as Record<keyof typeof values, number>
        // Each step of the funnel is no larger than the one before.
        const funnel = [v.impressions, v.linkClicks, v.landingViews, v.leads, v.qualifiedLeads, v.bookedCalls, v.attendedCalls, v.sales]
        assert.deepEqual(funnel, [...funnel].sort((a, b) => b - a), where)
        assert.ok(v.reach <= v.impressions, where)
        assert.equal(v.revenue, v.sales * fee, where)
        assert.ok(v.spend <= dailyCap * 7, where)
        const cost = v.spend / v.qualifiedLeads
        assert.equal(cost <= target, index > 0, `${where} cost ${cost} against ${target}`)
        spend += v.spend
        sales += v.sales
      }
      assert.ok(spend <= ceiling)
      assert.ok(spend / sales <= maxAcquisitionCost)
    })

    test('legal notes cite an official source and a check date', () => {
      assert.ok(market.legalNotes.length > 0)
      for (const note of market.legalNotes) {
        filled(note.text, note.topic)
        assert.match(note.checked, /^\d{4}-\d{2}-\d{2}$/)
        assert.ok(note.sources.length > 0)
        for (const source of note.sources) assert.match(source.url, /^https:\/\//)
      }
    })
  })
}
