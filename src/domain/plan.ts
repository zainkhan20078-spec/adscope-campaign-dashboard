import type { MarketId, SampleLocale } from '../content/markets/types.ts'
import { mondayOf, type IsoDate } from './dates.ts'
import { allCityIds, defaultLocale } from './market.ts'

/** The first area, the wider one around it, and the whole country. Their names come from the market. */
export const STAGE_IDS = ['start', 'region', 'country'] as const
export type StageId = (typeof STAGE_IDS)[number]

export const CHECKLIST_IDS = ['offer', 'budget', 'access', 'audit', 'booking', 'tracking', 'crm', 'approval'] as const
export type ChecklistId = (typeof CHECKLIST_IDS)[number]

export const WEEK_NUMBERS = [1, 2, 3, 4] as const
export type WeekNumber = (typeof WEEK_NUMBERS)[number]

/** Three organic posts and one paid action a week. */
export const SLOT_IDS = ['mon', 'wed', 'fri', 'paid'] as const
export type SlotId = (typeof SLOT_IDS)[number]

export type PostId = `w${WeekNumber}-${SlotId}`
export const POST_IDS: readonly PostId[] = WEEK_NUMBERS.flatMap((week) =>
  SLOT_IDS.map((slot): PostId => `w${week}-${slot}`),
)

export const POST_STATUSES = ['idea', 'drafted', 'approved', 'scheduled', 'published'] as const
export type PostStatus = (typeof POST_STATUSES)[number]

/** Counted things: whole numbers. */
export const COUNT_FIELDS = [
  'reach',
  'impressions',
  'linkClicks',
  'landingViews',
  'leads',
  'qualifiedLeads',
  'bookedCalls',
  'attendedCalls',
  'sales',
] as const
/** In the market's currency, to two places. */
export const MONEY_FIELDS = ['spend', 'revenue'] as const
export type ReportNumberField = (typeof COUNT_FIELDS)[number] | (typeof MONEY_FIELDS)[number]

export type ReportValues = Record<ReportNumberField, number | null>

export interface ReportNotes {
  observations: string
  nextActions: string
  decision: string
}

export type WeeklyReport = ReportValues & {
  id: string
  /** Always a Monday. */
  weekStart: IsoDate
  area: StageId
  complete: boolean
  notes: ReportNotes
}

export interface Business {
  name: string
  offer: string
  serviceArea: string
  qualifiedLead: string
}

export interface Budget {
  ceiling: number | null
  dailyCap: number | null
  targetCostPerQualifiedLead: number | null
  maxAcquisitionCost: number | null
  /** Percentage of the budget on the principal test; the rest goes to the challenger. */
  mainShare: number
}

export interface ChecklistEntry {
  done: boolean
  owner: string
  due: IsoDate | null
}

/** The reader's own wording, kept apart for each sample language. A missing one means that sample is in use. */
export type LocaleText = Partial<Record<SampleLocale, string>>

export interface Post {
  text: LocaleText
  status: PostStatus
  owner: string
}

export const AD_COPY_IDS = ['headline', 'body', 'tagline', 'cta'] as const
export type AdCopyId = (typeof AD_COPY_IDS)[number]
export type AdCopy = Record<AdCopyId, LocaleText>

export interface Areas {
  current: StageId
  /** The Monday of the week the plan last moved to `current`; null while it has never moved. */
  currentSince: IsoDate | null
  /** The Monday of the week the start cities last changed with records saved; null while they never have. */
  citiesSince: IsoDate | null
  trackingConfirmed: boolean
  capacityConfirmed: boolean
  economicsConfirmed: boolean
}

export interface Plan {
  version: 1
  /** Fixes the currency, so figures from two countries never meet in one plan. */
  market: MarketId
  /** City ids, at least one, where the market plans by city; otherwise empty. */
  startCities: string[]
  /** Which of the market’s sample languages the suggestions are shown in. */
  language: SampleLocale
  /** New each time the whole plan is replaced, so unsaved work cannot land in another plan. */
  id: string
  isExample: boolean
  business: Business
  /** Always a Monday. */
  launchDate: IsoDate | null
  budget: Budget
  checklist: Record<ChecklistId, ChecklistEntry>
  posts: Record<PostId, Post>
  areas: Areas
  adCopy: AdCopy
  reports: WeeklyReport[]
}

export const recordOf = <K extends string, V>(keys: readonly K[], value: (key: K) => V) =>
  Object.fromEntries(keys.map((key) => [key, value(key)])) as Record<K, V>

export function emptyPlan(market: MarketId): Plan {
  return {
    version: 1,
    market,
    startCities: allCityIds(market),
    language: defaultLocale(market),
    id: '',
    isExample: false,
    business: { name: '', offer: '', serviceArea: '', qualifiedLead: '' },
    launchDate: null,
    budget: {
      ceiling: null,
      dailyCap: null,
      targetCostPerQualifiedLead: null,
      maxAcquisitionCost: null,
      mainShare: 80,
    },
    checklist: recordOf(CHECKLIST_IDS, () => ({ done: false, owner: '', due: null })),
    posts: recordOf(POST_IDS, () => ({ text: {}, status: 'idea' as const, owner: '' })),
    areas: { current: 'start', currentSince: null, citiesSince: null, trackingConfirmed: false, capacityConfirmed: false, economicsConfirmed: false },
    adCopy: recordOf(AD_COPY_IDS, () => ({})),
    reports: [],
  }
}

/** True until the reader has entered anything. */
export const isEmptyPlan = (plan: Plan) =>
  JSON.stringify({ ...plan, id: '' }) === JSON.stringify(emptyPlan(plan.market))

export function emptyReport(id: string, weekStart: IsoDate, area: StageId): WeeklyReport {
  return {
    ...recordOf([...MONEY_FIELDS, ...COUNT_FIELDS], () => null),
    id,
    weekStart: mondayOf(weekStart),
    area,
    complete: false,
    notes: { observations: '', nextActions: '', decision: '' },
  }
}

/** Oldest first; areas in stage order within a week. */
export const sortReports = (reports: readonly WeeklyReport[]) =>
  [...reports].sort(
    (a, b) => a.weekStart.localeCompare(b.weekStart) || STAGE_IDS.indexOf(a.area) - STAGE_IDS.indexOf(b.area),
  )

/** The other report already holding this week and area, if any. Each pair may appear once. */
export const clashingReport = (reports: readonly WeeklyReport[], report: WeeklyReport) =>
  reports.find((r) => r.id !== report.id && r.weekStart === report.weekStart && r.area === report.area)
