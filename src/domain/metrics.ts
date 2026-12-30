import { addDays, daysBetween, isPlausibleDate, type IsoDate } from './dates.ts'
import {
  COUNT_FIELDS,
  MONEY_FIELDS,
  POST_IDS,
  recordOf,
  sortReports,
  WEEK_NUMBERS,
  type Plan,
  type PostId,
  type ReportNumberField,
  type ReportValues,
  type SlotId,
  type WeekNumber,
  type WeeklyReport,
} from './plan.ts'

export const ratio = (numerator: number | null, denominator: number | null): number | null =>
  numerator === null || denominator === null || denominator === 0 ? null : numerator / denominator

const METRIC_FIELDS = {
  costPerQualifiedLead: ['spend', 'qualifiedLeads'],
  acquisitionCost: ['spend', 'sales'],
  roas: ['revenue', 'spend'],
  linkCtr: ['linkClicks', 'impressions'],
  landingConversion: ['leads', 'landingViews'],
  frequency: ['impressions', 'reach'],
  attendanceRate: ['attendedCalls', 'bookedCalls'],
} as const satisfies Record<string, readonly [ReportNumberField, ReportNumberField]>

export type MetricId = keyof typeof METRIC_FIELDS

export function metricValue(values: ReportValues, id: MetricId): number | null {
  const [top, bottom] = METRIC_FIELDS[id]
  return ratio(values[top], values[bottom])
}

export const costPerQualifiedLead = (v: ReportValues) => metricValue(v, 'costPerQualifiedLead')

const sum = (numbers: readonly number[]) =>
  numbers.length === 0 ? null : Math.round(numbers.reduce((a, b) => a + b, 0) * 100) / 100

/** Sum of each field over the weeks that record it; null when none does. */
export const totals = (reports: readonly WeeklyReport[]): ReportValues =>
  recordOf([...MONEY_FIELDS, ...COUNT_FIELDS], (field) =>
    sum(reports.map((r) => r[field]).filter((n) => n !== null)),
  )

/**
 * A metric across several weeks. Only weeks holding both of its figures count, so a week with spend
 * but no lead figure yet cannot inflate the cost. Reach adds up across weeks, so the combined
 * frequency counts a person once for each week they were reached.
 */
export function overallMetric(reports: readonly WeeklyReport[], id: MetricId): number | null {
  const [top, bottom] = METRIC_FIELDS[id]
  return metricValue(totals(reports.filter((r) => r[top] !== null && r[bottom] !== null)), id)
}

export const PLAN_DAYS = 28

/** The Mondays of the four planned weeks. */
export const planWeekStarts = (launchDate: IsoDate): IsoDate[] =>
  WEEK_NUMBERS.map((week) => addDays(launchDate, (week - 1) * 7))

/** 1 to 4, or null outside the plan or before a launch date is set. */
export function planWeekNumber(launchDate: IsoDate | null, weekStart: IsoDate): WeekNumber | null {
  if (!launchDate) return null
  const index = daysBetween(launchDate, weekStart) / 7
  return WEEK_NUMBERS[index] ?? null
}

/** The 28 days that headline figures cover. Without a launch date they start at the earliest record. */
export function planWindow(plan: Pick<Plan, 'launchDate' | 'reports'>, today: IsoDate) {
  const start =
    plan.launchDate ?? sortReports(plan.reports).find((r) => isPlausibleDate(r.weekStart, today))?.weekStart
  return start ? { start, end: addDays(start, PLAN_DAYS - 1) } : null
}

export type PlanWindow = NonNullable<ReturnType<typeof planWindow>>

export const inWindow = (window: PlanWindow | null, weekStart: IsoDate) =>
  window !== null && weekStart >= window.start && weekStart <= window.end

export function splitByWindow(plan: Pick<Plan, 'launchDate' | 'reports'>, today: IsoDate) {
  const window = planWindow(plan, today)
  const inside: WeeklyReport[] = []
  const outside: WeeklyReport[] = []
  for (const report of plan.reports) (inWindow(window, report.weekStart) ? inside : outside).push(report)
  return { window, inside, outside }
}

interface PacingPoint {
  week: WeekNumber
  /** Last day of the week, counted from launch: 7, 14, 21 or 28. */
  day: number
  weekStart: IsoDate | null
  /** Spend recorded for this week across all areas. */
  spend: number
  /** Spend recorded from launch to the end of this week. */
  cumulative: number
}

export interface Pacing {
  status: 'no-launch-date' | 'before' | 'running' | 'ended'
  launchDate: IsoDate | null
  /** Days of the plan reached, counting today: 0 before launch, never above 28. */
  elapsedDays: number
  ceiling: number | null
  /** Recorded inside the 28 days; null when no spend is recorded. */
  spend: number | null
  /** Recorded spend dated before launch or after day 28. Not counted in `spend`. */
  outsideSpend: number
  outsideRecords: number
  /** Everything recorded, whatever its date. */
  totalSpend: number
  /** Negative once spend passes the ceiling. */
  remaining: number | null
  /** An even share of the ceiling for the days elapsed. */
  expected: number | null
  overCeiling: boolean
  /** Over only once spend dated outside the 28 days is added. */
  overCeilingInAll: boolean
  /** Weeks holding a record with no spend figure, so their spend may be understated. */
  blankSpendWeeks: WeekNumber[]
  /** Weeks with recorded spend, in order. */
  points: PacingPoint[]
  /** Weeks that have finished with no spend recorded. */
  missingWeeks: WeekNumber[]
  /** Weeks whose spend exceeds seven times the daily cap. */
  weeksOverDailyCap: WeekNumber[]
}

export function pacing(plan: Plan, today: IsoDate): Pacing {
  const { ceiling, dailyCap } = plan.budget
  const { window, inside, outside } = splitByWindow(plan, today)
  const start = window?.start ?? null

  const byWeek = new Map<WeekNumber, number>()
  const blank = new Set<WeekNumber>()
  for (const report of inside) {
    const week = planWeekNumber(start, report.weekStart)!
    if (report.spend === null) blank.add(week)
    else byWeek.set(week, (byWeek.get(week) ?? 0) + report.spend)
  }
  const outsideSpend = totals(outside).spend ?? 0

  let cumulative = 0
  const points = WEEK_NUMBERS.filter((week) => byWeek.has(week)).map((week): PacingPoint => {
    const spend = byWeek.get(week)!
    cumulative = Math.round((cumulative + spend) * 100) / 100
    return { week, day: week * 7, weekStart: start && addDays(start, (week - 1) * 7), spend, cumulative }
  })

  const day = plan.launchDate ? daysBetween(plan.launchDate, today) + 1 : 0
  const elapsedDays = Math.min(PLAN_DAYS, Math.max(0, day))
  const status = !plan.launchDate ? 'no-launch-date' : day < 1 ? 'before' : day > PLAN_DAYS ? 'ended' : 'running'
  const spend = points.length ? cumulative : null
  const totalSpend = Math.round((cumulative + outsideSpend) * 100) / 100
  const overCeiling = ceiling !== null && spend !== null && spend > ceiling

  return {
    status,
    launchDate: plan.launchDate,
    elapsedDays,
    ceiling,
    spend,
    outsideSpend,
    outsideRecords: outside.length,
    totalSpend,
    remaining: ceiling === null ? null : Math.round((ceiling - (spend ?? 0)) * 100) / 100,
    expected: ceiling === null || !plan.launchDate ? null : (ceiling * elapsedDays) / PLAN_DAYS,
    overCeiling,
    overCeilingInAll: !overCeiling && ceiling !== null && totalSpend > ceiling,
    blankSpendWeeks: WEEK_NUMBERS.filter((week) => blank.has(week)),
    points,
    missingWeeks: plan.launchDate
      ? WEEK_NUMBERS.filter((week) => day > week * 7 && !byWeek.has(week))
      : [],
    weeksOverDailyCap: dailyCap === null ? [] : points.filter((p) => p.spend > dailyCap * 7).map((p) => p.week),
  }
}

const SLOT_DAY: Record<SlotId, number> = { mon: 0, wed: 2, fri: 4, paid: 0 }

/** The date of every post. Paid actions fall on the Monday of their week. */
export function postDates(launchDate: IsoDate | null): Record<PostId, IsoDate | null> {
  return recordOf(POST_IDS, (id) => {
    if (!launchDate) return null
    const [week, slot] = id.slice(1).split('-') as [string, SlotId]
    return addDays(launchDate, (Number(week) - 1) * 7 + SLOT_DAY[slot])
  })
}

