/**
 * Market data for the planner. Data only: no React, and nothing here reads or changes a plan.
 * The interface stays in English, so every name, description and note is English. Only sample ad
 * material is written in the market's own language, with an English gloss where that is not English.
 */
import type { IsoDate } from '../../domain/dates.ts'
import type { Budget, Business, PostId, ReportNotes, ReportValues } from '../../domain/plan.ts'

export type MarketId = 'uk' | 'es' | 'us' | 'ca'

export type SampleLocale = 'en-GB' | 'en-US' | 'en-CA' | 'es-ES' | 'fr-CA'

export type CurrencyCode = 'GBP' | 'EUR' | 'USD' | 'CAD'

export interface StageArea {
  /** As a label: "South East". */
  name: string
  /** Inside a sentence: "the South East", "your cities’ home states". */
  inSentence: string
  description: string
}

export interface SampleCopy {
  ad: { headline: string; body: string; tagline: string; cta: string }
  /** Calendar suggestions, one for each post. */
  calendar: Readonly<Record<PostId, string>>
  carousel: readonly [string, string, string, string, string]
  /** On-screen line of each video scene, in order. */
  video: readonly [string, string, string, string]
}

/** A sample ad image in public/creative-assets, 1080 x 1350. */
export interface Artwork {
  /** File name without ".png". */
  file: string
  alt: string
}

export type SampleLanguage = { name: string; copy: SampleCopy; artwork: readonly [Artwork, Artwork] } & (
  | { locale: 'en-GB' | 'en-US' | 'en-CA'; gloss: null }
  /** gloss has the same shape as copy and gives the English meaning of each string. */
  | { locale: 'es-ES' | 'fr-CA'; gloss: SampleCopy }
)

export interface ExampleWeek {
  values: ReportValues
  notes: ReportNotes
}

/** A fictional business three complete weeks into its plan. Always shown as example data. */
export interface ExampleBusiness {
  business: Business
  /** Ids of the cities the example starts in; empty where the market does not plan by city. */
  startCities: readonly string[]
  budget: Budget
  /** First month's fee from each client signed; revenue is sales times this. */
  fee: number
  /** Oldest first, all in the first stage. */
  weeks: readonly [ExampleWeek, ExampleWeek, ExampleWeek]
}

export interface LegalNote {
  topic: 'Tracking and consent' | 'Privacy' | 'Advertising claims' | 'Language'
  text: string
  /** Official sources only: a regulator, government or official gazette. */
  sources: readonly { name: string; url: string }[]
  /** When the note was last checked against its sources. */
  checked: IsoDate
}

export interface Market {
  id: MarketId
  country: string
  /**
   * Locale tags for Intl. `date` is always an English locale, so month names match the English
   * interface; `number` follows the market's own separators.
   */
  locales: { number: string; date: string }
  currency: CurrencyCode
  /** As in "Amounts in pounds". */
  currencyName: string
  /** The symbol to show. Intl prints both USD and CAD as a bare "$" in their home locales. */
  currencyLabel: '£' | '€' | 'US$' | 'CA$'
  /** How many cities the first stage can hold at once. */
  maxStartCities: number
  /** In widening order, matching the three stage ids of a plan. */
  stages: readonly [StageArea, StageArea, StageArea]
  samples: readonly [SampleLanguage, ...SampleLanguage[]]
  example: ExampleBusiness
  /** Shown under "Check before you advertise here", with `legalDisclaimer`. */
  legalNotes: readonly LegalNote[]
}
