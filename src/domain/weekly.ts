import { markets } from '../content/markets/index.ts'
import { addDays, isPlausibleDate, mondayOf, type IsoDate } from './dates.ts'
import { csvStyle } from './format.ts'
import { inWindow, metricValue, overallMetric, planWindow, ratio, totals, type MetricId } from './metrics.ts'
import {
  COUNT_FIELDS,
  MONEY_FIELDS,
  sortReports,
  STAGE_IDS,
  type Plan,
  type StageId,
  type ReportNumberField,
  type ReportValues,
  type WeeklyReport,
} from './plan.ts'

interface Warning {
  id:
    | 'unfinished-week'
    | 'not-started'
    | 'before-launch'
    | 'over-cap'
    | 'reach'
    | 'clicks'
    | 'landing'
    | 'qualified'
    | 'booked'
    | 'attended'
    | 'sales'
    | 'revenue'
    | 'spend-without-delivery'
    | 'delivery-without-spend'
  text: string
}

interface WarningContext {
  today: IsoDate
  launchDate: IsoDate | null
  dailyCap: number | null
}

/** Entries that look wrong. They never stop a save: the reader may know better. */
export function sanityWarnings(
  report: ReportValues & { weekStart: IsoDate | null },
  { today, launchDate, dailyCap }: WarningContext,
): Warning[] {
  const out: Warning[] = []
  const warn = (when: boolean, id: Warning['id'], text: string) => when && out.push({ id, text })
  const above = (a: ReportNumberField, b: ReportNumberField) =>
    report[a] !== null && report[b] !== null && report[a]! > report[b]!

  const { weekStart, spend, revenue, sales, impressions } = report
  if (weekStart) {
    warn(weekStart > today, 'not-started', 'This week has not started yet. Check the date.')
    warn(weekStart <= today && addDays(weekStart, 6) >= today, 'unfinished-week', 'This week has not finished, so the figures may still change.')
    warn(launchDate !== null && weekStart < launchDate, 'before-launch', 'This week is before the launch date.')
  }
  warn(spend !== null && dailyCap !== null && spend > dailyCap * 7, 'over-cap', 'Spend is above seven days at the daily cap.')
  warn(above('reach', 'impressions'), 'reach', 'Reach is above impressions. Each person reached sees at least one impression.')
  warn(above('linkClicks', 'impressions'), 'clicks', 'Link clicks are above impressions.')
  warn(above('landingViews', 'linkClicks'), 'landing', 'Landing page views are above link clicks. Check the figure covers ad traffic only.')
  warn(above('qualifiedLeads', 'leads'), 'qualified', 'There are more qualified leads than leads.')
  warn(above('bookedCalls', 'leads'), 'booked', 'There are more booked calls than leads.')
  warn(above('attendedCalls', 'bookedCalls'), 'attended', 'More calls were attended than booked.')
  warn(above('sales', 'leads'), 'sales', 'There are more sales than leads. Check whether some came from earlier weeks.')
  warn((revenue ?? 0) > 0 && (sales ?? 0) === 0, 'revenue', 'Revenue is recorded with no sales.')
  warn((spend ?? 0) > 0 && impressions === 0, 'spend-without-delivery', 'Money was spent but there are no impressions.')
  warn(spend === 0 && (impressions ?? 0) > 0, 'delivery-without-spend', 'There are impressions but no spend.')
  return out
}

/** The figures a week still needs before it can be marked complete. */
export const missingForComplete = (report: ReportValues) =>
  (['spend', 'qualifiedLeads'] as const).filter((field) => report[field] === null)

/**
 * The first week this area has no record for, from when it started running. Never a week that has not
 * begun: null when there is nothing to propose.
 */
export function nextUnreportedWeek(plan: Plan, area: StageId, today: IsoDate): IsoDate | null {
  const known = sortReports(plan.reports).filter((r) => isPlausibleDate(r.weekStart, today))
  const mine = known.filter((r) => r.area === area)
  const thisWeek = mondayOf(today)
  const fallback = plan.launchDate ?? known[0]?.weekStart ?? addDays(thisWeek, -7)
  // A later area starts with its first record or the week it was added, whichever is earlier.
  const added = area === plan.areas.current ? plan.areas.currentSince : null
  const own = [mine[0]?.weekStart, added].filter((d) => d != null).sort()[0]
  let week = area === STAGE_IDS[0] ? fallback : (own ?? fallback)

  const taken = new Set(mine.map((r) => r.weekStart))
  while (taken.has(week)) week = addDays(week, 7)
  return week <= thisWeek ? week : null
}

/** The most weeks a chart draws, whatever the records say. */
export const SERIES_LIMIT = 104

interface SeriesPoint {
  weekStart: IsoDate
  spend: number | null
  costPerQualifiedLead: number | null
  qualifiedLeads: number | null
}

/** One point per calendar week from the first record to the last, areas combined, gaps kept. */
export function weeklySeries(reports: readonly WeeklyReport[], today: IsoDate): SeriesPoint[] {
  const sorted = sortReports(reports.filter((r) => isPlausibleDate(r.weekStart, today)))
  if (!sorted.length) return []
  const points: SeriesPoint[] = []
  const last = sorted.at(-1)!.weekStart
  const earliest = addDays(last, -7 * (SERIES_LIMIT - 1))
  const first = sorted[0]!.weekStart > earliest ? sorted[0]!.weekStart : earliest
  for (let week = first; week <= last; week = addDays(week, 7)) {
    const here = sorted.filter((r) => r.weekStart === week)
    const sum = totals(here)
    points.push({
      weekStart: week,
      spend: sum.spend,
      qualifiedLeads: sum.qualifiedLeads,
      costPerQualifiedLead: overallMetric(here, 'costPerQualifiedLead'),
    })
  }
  return points
}

const FUNNEL_FIELDS = ['landingViews', 'leads', 'qualifiedLeads', 'bookedCalls', 'attendedCalls', 'sales'] as const
type FunnelField = (typeof FUNNEL_FIELDS)[number]

interface FunnelStep {
  field: FunnelField
  count: number | null
  /** This step over the one before, using only weeks that record both. */
  rate: number | null
}

export function funnel(reports: readonly WeeklyReport[]): FunnelStep[] {
  const sum = totals(reports)
  return FUNNEL_FIELDS.map((field, index) => {
    const before = FUNNEL_FIELDS[index - 1]
    if (!before) return { field, count: sum[field], rate: null }
    const both = totals(reports.filter((r) => r[field] !== null && r[before] !== null))
    return { field, count: sum[field], rate: ratio(both[field], both[before]) }
  })
}

const CSV_METRICS: readonly MetricId[] = [
  'costPerQualifiedLead',
  'acquisitionCost',
  'roas',
  'linkCtr',
  'landingConversion',
  'frequency',
  'attendanceRate',
]

export interface CsvLabels {
  week: string
  area: string
  complete: string
  inWindow: string
  yes: string
  no: string
  currency: string
  areas: Record<WeeklyReport['area'], string>
  fields: Record<ReportNumberField, string>
  metrics: Record<MetricId, string>
  notes: Record<keyof WeeklyReport['notes'], string>
}

/** A header row, then one row per recorded week. A figure that was not recorded stays empty. */
export function reportRows(plan: Pick<Plan, 'market' | 'reports' | 'launchDate'>, labels: CsvLabels, today: IsoDate): string[][] {
  const window = planWindow(plan, today)
  const fields = [...MONEY_FIELDS, ...COUNT_FIELDS]
  const notes = ['observations', 'nextActions', 'decision'] as const
  const { decimal } = csvStyle(plan.market)
  const cell = (n: number | null) => (n === null ? '' : String(Math.round(n * 10000) / 10000).replace('.', decimal))
  return [
    [
      labels.week,
      labels.area,
      labels.complete,
      labels.inWindow,
      labels.currency,
      ...fields.map((f) => labels.fields[f]),
      ...CSV_METRICS.map((m) => labels.metrics[m]),
      ...notes.map((n) => labels.notes[n]),
    ],
    ...sortReports(plan.reports).map((r) => [
      r.weekStart,
      labels.areas[r.area],
      r.complete ? labels.yes : labels.no,
      inWindow(window, r.weekStart) ? labels.yes : labels.no,
      markets[plan.market].currency,
      ...fields.map((f) => cell(r[f])),
      ...CSV_METRICS.map((m) => cell(metricValue(r, m))),
      ...notes.map((n) => r.notes[n]),
    ]),
  ]
}
