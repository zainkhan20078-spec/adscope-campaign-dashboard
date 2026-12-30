import { markets } from '../content/markets/index.ts'
import type { MarketId } from '../content/markets/types.ts'

// Calendar dates as 'YYYY-MM-DD' strings. Arithmetic runs on UTC day numbers, so clock changes cannot shift a date.

export type IsoDate = string

const DAY_MS = 86_400_000
const PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

const toDay = (date: IsoDate) => Date.parse(`${date}T00:00:00Z`) / DAY_MS
const fromDay = (day: number): IsoDate => new Date(day * DAY_MS).toISOString().slice(0, 10)

export function isIsoDate(value: unknown): value is IsoDate {
  if (typeof value !== 'string' || !PATTERN.test(value)) return false
  const day = toDay(value)
  return Number.isFinite(day) && fromDay(day) === value
}

/** The Monday of the week holding 1 January 2020. Anything earlier is taken to be a typing mistake. */
export const EARLIEST_DATE: IsoDate = '2019-12-30'

export const latestDate = (today: IsoDate): IsoDate => `${Number(today.slice(0, 4)) + 5}${today.slice(4)}`

export const isPlausibleDate = (date: IsoDate, today: IsoDate) => date >= EARLIEST_DATE && date <= latestDate(today)

type DateEntry = { kind: 'save'; value: IsoDate | null } | { kind: 'refuse'; reason: 'partial' | 'range' }

/**
 * What a date box holds. `badInput` is the browser saying that only some of it is filled in, when the box
 * reads as empty and must not be taken as cleared.
 */
export function readDateEntry(
  text: string,
  { badInput, snap, today }: { badInput: boolean; snap: boolean; today: IsoDate },
): DateEntry {
  if (badInput) return { kind: 'refuse', reason: 'partial' }
  if (text === '') return { kind: 'save', value: null }
  // Typing a year passes through 0002 and 0202, so wait for a whole one.
  if (!isIsoDate(text) || text < '1900') return { kind: 'refuse', reason: 'partial' }
  const value = snap ? mondayOf(text) : text
  return isPlausibleDate(value, today) ? { kind: 'save', value } : { kind: 'refuse', reason: 'range' }
}

/** Completes "Enter a date …" and "… should be a date …". */
export const dateRange = (today: IsoDate) => `between 2020 and ${latestDate(today).slice(0, 4)}`

export const addDays = (date: IsoDate, days: number) => fromDay(toDay(date) + days)

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export const daysBetween = (from: IsoDate, to: IsoDate) => toDay(to) - toDay(from)

/** The Monday of the week containing `date`. */
export function mondayOf(date: IsoDate): IsoDate {
  const weekday = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7
  return addDays(date, -weekday)
}

export const isMonday = (date: IsoDate) => mondayOf(date) === date

/** The calendar date shown by the reader's own clock. */
export function localIsoDate(now: Date): IsoDate {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const formats = {
  /** 4 Jan, or Jan 4 */
  short: { day: 'numeric', month: 'short' },
  /** 4 January 2027, or January 4, 2027 */
  long: { day: 'numeric', month: 'long', year: 'numeric' },
  /** Mon 4 Jan, or Mon Jan 4 */
  weekday: { weekday: 'short', day: 'numeric', month: 'short' },
} satisfies Record<string, Intl.DateTimeFormatOptions>

/** In the market's order. The year is added whenever it is not the current one. */
export function formatDate(
  date: IsoDate,
  market: MarketId,
  style: keyof typeof formats = 'short',
  thisYear = new Date().getFullYear(),
): string {
  const year = Number(date.slice(0, 4)) === thisYear ? {} : ({ year: 'numeric' } as const)
  const { date: locale } = markets[market].locales
  const text = new Intl.DateTimeFormat(locale, { ...year, ...formats[style], timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  )
  // British usage has no comma after the weekday; American and Canadian keep it.
  return locale === 'en-GB' ? text.replace(/^([A-Za-z]{3}),/, '$1') : text
}
