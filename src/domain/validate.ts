import { MARKET_IDS, markets } from '../content/markets/index.ts'
import type { MarketId } from '../content/markets/types.ts'
import { slotDetails } from '../content/calendar.ts'
import { fieldLabels, noteLabels } from '../content/reports.ts'
import { checklistItems, setup } from '../content/setup.ts'
import { dateRange, formatDate, isIsoDate, isMonday, isPlausibleDate, localIsoDate, type IsoDate } from './dates.ts'
import { MAX_NUMBER } from './format.ts'
import { allCityIds, countryInSentence, stageArea } from './market.ts'
import {
  AD_COPY_IDS,
  CHECKLIST_IDS,
  clashingReport,
  COUNT_FIELDS,
  MONEY_FIELDS,
  POST_IDS,
  POST_STATUSES,
  recordOf,
  sortReports,
  STAGE_IDS,
  type LocaleText,
  type Plan,
  type SlotId,
  type WeeklyReport,
} from './plan.ts'

type ParseResult = { ok: true; plan: Plan } | { ok: false; error: string }

export interface ParseOptions {
  today?: IsoDate
  /** Where the text came from, which decides how problems are worded. */
  source?: 'file' | 'saved'
  /** Accept dates outside the plausible range, so that data already saved is never thrown away. */
  lenient?: boolean
}

const MAX_FILE_CHARS = 2_000_000
const MAX_TEXT = 5_000
const MAX_REPORTS = 600

class Invalid extends Error {}

const fail = (label: string, expected: string): never => {
  throw new Invalid(`${label.charAt(0).toUpperCase()}${label.slice(1)} should be ${expected}.`)
}

type Fields = Record<string, unknown>

const object = (value: unknown, label: string): Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Fields)
    : fail(label, 'a group of fields')

const text = (value: unknown, label: string): string =>
  typeof value === 'string' && value.length <= MAX_TEXT ? value : fail(label, `text of at most ${MAX_TEXT} characters`)

const flag = (value: unknown, label: string): boolean =>
  typeof value === 'boolean' ? value : fail(label, 'true or false')

const amount = (value: unknown, label: string, max = MAX_NUMBER): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max
    ? value
    : fail(label, `a number from 0 to ${max}`)

const optional = <T>(value: unknown, label: string, read: (value: unknown, label: string) => T): T | null =>
  value === null ? null : read(value, label)

const count = (value: unknown, label: string): number =>
  Number.isInteger(value) ? amount(value, label) : fail(label, 'a whole number')

const oneOf = <T extends string>(value: unknown, label: string, allowed: readonly T[], names: readonly string[] = allowed): T =>
  allowed.includes(value as T) ? (value as T) : fail(label, `one of ${names.join(', ')}`)

function dates({ today = localIsoDate(new Date()), lenient }: ParseOptions) {
  const date = (value: unknown, label: string): IsoDate => {
    if (!isIsoDate(value)) return fail(label, 'a date written as YYYY-MM-DD')
    return lenient || isPlausibleDate(value, today) ? value : fail(label, `a date ${dateRange(today)}`)
  }
  const monday = (value: unknown, label: string): IsoDate => {
    const day = date(value, label)
    return isMonday(day) ? day : fail(label, 'a Monday')
  }
  return { date, monday }
}

const areaNames = (market: MarketId) => STAGE_IDS.map((id) => stageArea(market, id).name)

function startCities(value: unknown, market: MarketId): string[] {
  const known = allCityIds(market)
  if (!Array.isArray(value)) return fail('start cities', 'a list of cities')
  if (!known.length) return value.length ? fail('start cities', `empty for ${countryInSentence(market)}`) : []
  if (!value.length) return fail('start cities', 'a list with at least one city')
  if (new Set(value).size !== value.length || !value.every((id) => known.includes(id as string))) {
    return fail('start cities', `cities Catchment plans for in ${countryInSentence(market)}, each once`)
  }
  return known.filter((id) => value.includes(id))
}

type Kit = ReturnType<typeof dates> & { market: MarketId }

function report(value: unknown, index: number, { monday, market }: Kit): WeeklyReport {
  const nth = `weekly record ${index + 1}`
  const r = object(value, nth)
  const name = isIsoDate(r.weekStart) ? `week of ${formatDate(r.weekStart, market)}` : nth
  const at = (field: string) => `${name}, ${field.toLowerCase()}`
  const notes = object(r.notes, at('notes'))
  const id = text(r.id, at('id'))
  if (!id) fail(at('id'), 'filled in')
  return {
    ...recordOf(MONEY_FIELDS, (f) => optional(r[f], at(fieldLabels[f]), amount)),
    ...recordOf(COUNT_FIELDS, (f) => optional(r[f], at(fieldLabels[f]), count)),
    id,
    weekStart: monday(r.weekStart, at('week starting')),
    area: oneOf(r.area, at('area'), STAGE_IDS, areaNames(market)),
    complete: flag(r.complete, at('complete')),
    notes: {
      observations: text(notes.observations, at(noteLabels.observations)),
      nextActions: text(notes.nextActions, at(noteLabels.nextActions)),
      decision: text(notes.decision, at(noteLabels.decision)),
    },
  }
}

function localeText(value: unknown, label: string, market: MarketId): LocaleText {
  const given = object(value, label)
  const known: readonly string[] = markets[market].samples.map((s) => s.locale)
  if (!Object.keys(given).every((locale) => known.includes(locale))) {
    return fail(label, `text in ${markets[market].samples.map((s) => s.name).join(' or ')}`)
  }
  return Object.fromEntries(Object.entries(given).map(([locale, own]) => [locale, text(own, label)]))
}

/** Copies known fields only, so nothing else in the input reaches the app. */
function read(value: unknown, options: ParseOptions): Plan {
  const { date, monday } = dates(options)
  const root = object(value, 'the plan')
  if (root.version !== 1) {
    throw new Invalid(
      typeof root.version === 'number'
        ? `This plan uses format version ${root.version}. This copy of Catchment reads version 1.`
        : 'This is not a Catchment plan: it has no format version.',
    )
  }
  if (!MARKET_IDS.includes(root.market as MarketId)) {
    throw new Invalid('This plan does not name a country this copy of Catchment knows.')
  }
  const market = root.market as MarketId
  const business = object(root.business, 'business details')
  const budget = object(root.budget, 'budget')
  const checklist = object(root.checklist, 'launch checklist')
  const posts = object(root.posts, 'calendar posts')
  const areas = object(root.areas, 'areas')
  const adCopy = object(root.adCopy, 'ad copy')
  if (!Array.isArray(root.reports) || root.reports.length > MAX_REPORTS) {
    fail('weekly records', `a list of at most ${MAX_REPORTS} weeks`)
  }
  const kit = { date, monday, market }
  const reports = (root.reports as unknown[]).map((r, i) => report(r, i, kit))
  if (new Set(reports.map((r) => r.id)).size !== reports.length) fail('weekly records', 'free of repeated ids')
  if (reports.some((r) => clashingReport(reports, r))) fail('weekly records', 'one entry per week and area')

  return {
    version: 1,
    market,
    startCities: startCities(root.startCities, market),
    language: oneOf(root.language, 'sample language', markets[market].samples.map((s) => s.locale)),
    id: text(root.id, 'plan id'),
    isExample: flag(root.isExample, 'the example marker'),
    business: {
      name: text(business.name, 'business name'),
      offer: text(business.offer, 'offer'),
      serviceArea: text(business.serviceArea, 'service area'),
      qualifiedLead: text(business.qualifiedLead, 'qualified lead definition'),
    },
    launchDate: optional(root.launchDate, 'launch date', monday),
    budget: {
      ceiling: optional(budget.ceiling, 'budget, spend ceiling', amount),
      dailyCap: optional(budget.dailyCap, 'budget, daily cap', amount),
      targetCostPerQualifiedLead: optional(budget.targetCostPerQualifiedLead, 'budget, target cost per qualified lead', amount),
      maxAcquisitionCost: optional(budget.maxAcquisitionCost, 'budget, maximum acquisition cost', amount),
      mainShare: amount(budget.mainShare, 'budget, main test share', 100),
    },
    checklist: recordOf(CHECKLIST_IDS, (key) => {
      const at = (field: string) => `${setup.prerequisitesTitle}, “${checklistItems[key].title}”, ${field}`
      const entry = object(checklist[key], at('entry'))
      return {
        done: flag(entry.done, at('done mark')),
        owner: text(entry.owner, at('owner')),
        due: optional(entry.due, at('due date'), date),
      }
    }),
    posts: recordOf(POST_IDS, (key) => {
      const [week, slot] = key.slice(1).split('-') as [string, SlotId]
      const at = (field: string) => `calendar, week ${week} ${slotDetails[slot].day.toLowerCase()} post, ${field}`
      const post = object(posts[key], at('entry'))
      return {
        text: localeText(post.text, at('text'), market),
        status: oneOf(post.status, at('status'), POST_STATUSES),
        owner: text(post.owner, at('owner')),
      }
    }),
    areas: {
      current: oneOf(areas.current, 'current area', STAGE_IDS, areaNames(market)),
      currentSince: optional(areas.currentSince, 'week of the last area change', monday),
      citiesSince:
        areas.citiesSince === undefined ? null : optional(areas.citiesSince, 'week of the last city change', monday),
      trackingConfirmed: flag(areas.trackingConfirmed, 'tracking confirmation'),
      capacityConfirmed: flag(areas.capacityConfirmed, 'capacity confirmation'),
      economicsConfirmed: flag(areas.economicsConfirmed, 'economics confirmation'),
    },
    adCopy: recordOf(AD_COPY_IDS, (key) =>
      localeText(adCopy[key], `ad copy, ${key === 'cta' ? 'call to action' : key}`, market),
    ),
    reports: sortReports(reports),
  }
}

export function parsePlan(json: string, options: ParseOptions = {}): ParseResult {
  const saved = options.source === 'saved'
  if (json.length > MAX_FILE_CHARS) {
    return { ok: false, error: `${saved ? 'The saved text' : 'This file'} is too large to be a Catchment plan.` }
  }
  let value: unknown
  try {
    value = JSON.parse(json)
  } catch {
    return {
      ok: false,
      error: saved ? 'The saved text is damaged.' : 'This file is not valid JSON. Choose a file exported from Catchment.',
    }
  }
  try {
    return { ok: true, plan: read(value, options) }
  } catch (error) {
    if (error instanceof Invalid) return { ok: false, error: error.message }
    throw error
  }
}

export const serialisePlan = (plan: Plan) => JSON.stringify(plan, null, 2)
