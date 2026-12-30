import { canadaMap } from '../content/canadaMap.ts'
import { markets } from '../content/markets/index.ts'
import type { MarketId, SampleLanguage, SampleLocale, StageArea } from '../content/markets/types.ts'
import type { LocaleText } from './plan.ts'
import { usMap } from '../content/usMap.ts'
import { STAGE_IDS, type Plan, type StageId } from './plan.ts'

export interface CityOption {
  id: string
  name: string
  /** The city's state or province. */
  region: string
}

const list = (cities: Record<string, { name: string; region: string }>): CityOption[] =>
  Object.entries(cities).map(([id, { name, region }]) => ({ id, name, region }))

const options: Record<MarketId, readonly CityOption[]> = {
  uk: [],
  es: [],
  us: list(usMap.cities),
  ca: list(canadaMap.cities),
}

/** The cities a plan may start in; empty where the first area is a single named one. */
export const cityOptions = (market: MarketId) => options[market]

export const allCityIds = (market: MarketId) => options[market].map((city) => city.id)

export const cityNames = (market: MarketId, ids: readonly string[]) =>
  options[market].filter((city) => ids.includes(city.id)).map((city) => city.name)

/** As it reads inside a sentence: "the United States", "Spain". */
export const countryInSentence = (market: MarketId) => {
  const { country } = markets[market]
  return country.startsWith('United') ? `the ${country}` : country
}

export const stageArea = (market: MarketId, stage: StageId): StageArea => markets[market].stages[STAGE_IDS.indexOf(stage)]!

export const defaultLocale = (market: MarketId): SampleLocale => markets[market].samples[0].locale

export const sampleFor = ({ market, language }: Pick<Plan, 'market' | 'language'>): SampleLanguage =>
  markets[market].samples.find((sample) => sample.locale === language) ?? markets[market].samples[0]

/**
 * What a box of suggested text shows in the plan's sample language. The meaning in English belongs to the
 * sample, so it goes once the text is the reader's own.
 */
export function shownText(
  plan: Pick<Plan, 'market' | 'language'>,
  own: LocaleText,
  sample: string,
  meaning?: string | null,
) {
  const { locale } = sampleFor(plan)
  const mine = own[locale]
  return mine === undefined
    ? { text: sample, edited: false, lang: locale, meaning: meaning ?? undefined }
    : { text: mine, edited: true, lang: undefined, meaning: undefined }
}

export interface CityChange {
  added: string[]
  removed: string[]
  /** Weeks already recorded for the cities as one group; the change should be confirmed when there are any. */
  weeks: number
}

/** What choosing these cities would do, or null when it changes nothing or chooses none. */
export function cityChange(plan: Plan, next: readonly string[]): CityChange | null {
  const added = next.filter((id) => !plan.startCities.includes(id))
  const removed = plan.startCities.filter((id) => !next.includes(id))
  if (!next.length || (!added.length && !removed.length)) return null
  return { added, removed, weeks: plan.reports.length }
}
