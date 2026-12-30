import { addDays, daysBetween, type IsoDate } from './dates.ts'
import { advanceableArea, areaConditions, diagnostic, spendBlockers, type Diagnostic } from './gates.ts'
import { overallMetric, pacing, PLAN_DAYS, planWeekStarts, postDates, splitByWindow, totals } from './metrics.ts'
import { CHECKLIST_IDS, POST_IDS, sortReports, STAGE_IDS, type Plan, type StageId, type WeekNumber } from './plan.ts'
import { overduePosts } from './schedule.ts'

export type PlanPosition =
  | { kind: 'unset' }
  | { kind: 'before'; days: number; start: IsoDate }
  | { kind: 'running'; week: number; start: IsoDate; end: IsoDate }
  | { kind: 'ended'; days: number; end: IsoDate }

export function planPosition(launchDate: IsoDate | null, today: IsoDate): PlanPosition {
  if (!launchDate) return { kind: 'unset' }
  const day = daysBetween(launchDate, today)
  const end = addDays(launchDate, PLAN_DAYS - 1)
  if (day < 0) return { kind: 'before', days: -day, start: launchDate }
  if (day >= PLAN_DAYS) return { kind: 'ended', days: daysBetween(end, today), end }
  return { kind: 'running', week: Math.floor(day / 7) + 1, start: launchDate, end }
}

/** The figures at the head of the overview, each with how much of the record stands behind it. */
export function headline(plan: Plan, today: IsoDate) {
  const { spend, outsideSpend, outsideRecords, ceiling } = pacing(plan, today)
  const reports = splitByWindow(plan, today).inside
  const costWeeks = reports.filter((r) => r.spend !== null && r.qualifiedLeads !== null)
  const returnWeeks = reports.filter((r) => r.spend !== null && r.revenue !== null)
  const cost = overallMetric(reports, 'costPerQualifiedLead')
  const target = plan.budget.targetCostPerQualifiedLead
  return {
    spend,
    outsideSpend,
    outsideRecords,
    ceiling,
    qualifiedLeads: totals(reports).qualifiedLeads,
    leadRecords: reports.filter((r) => r.qualifiedLeads !== null).length,
    unfinishedRecords: reports.filter((r) => !r.complete).length,
    records: reports.length,
    spendRecords: reports.filter((r) => r.spend !== null).length,
    cost,
    costRecords: costWeeks.length,
    target,
    overTarget: cost !== null && target !== null && cost > target + 1e-9,
    roas: overallMetric(reports, 'roas'),
    returnRecords: returnWeeks.length,
  }
}

export type Headline = ReturnType<typeof headline>

export type LimitId = 'ceiling' | 'dailyCap' | 'targetCostPerQualifiedLead' | 'maxAcquisitionCost'
export type BusinessId = keyof Plan['business']

export type NextAction = { href: string } & (
  | { id: 'over-ceiling'; over: number; ceiling: number }
  | { id: 'over-daily-cap'; weeks: WeekNumber[]; dailyCap: number }
  | { id: 'diagnostic'; area: StageId; spend: number; threshold: number; provisional: boolean; everLed: boolean }
  | { id: 'spend-unchecked'; area: StageId; week: IsoDate; missing: NonNullable<Diagnostic['missing']> }
  | { id: 'limits'; missing: LimitId[] }
  | { id: 'business'; missing: BusinessId[] }
  | { id: 'launch-date' }
  | { id: 'setup-overdue' | 'setup-open' | 'setup-unowned'; count: number }
  | { id: 'posts-late'; count: number; scheduled: number }
  | { id: 'posts-due'; count: number; first: IsoDate }
  /** `area` is set once more than one area should be recording. */
  | { id: 'report-missing'; weeks: WeekNumber[]; area?: StageId }
  | { id: 'report-incomplete'; weeks: WeekNumber[] }
  | { id: 'confirm-tracking' | 'confirm-capacity' | 'confirm-economics' }
  | { id: 'widen'; area: StageId }
)

/** What the reader can do now, most urgent first. */
export function nextActions(plan: Plan, today: IsoDate): NextAction[] {
  const actions: NextAction[] = []
  const { budget, business, launchDate, checklist, areas } = plan
  const spending = pacing(plan, today)

  if (spending.overCeiling || spending.overCeilingInAll) {
    const over = Math.round((spending.totalSpend - budget.ceiling!) * 100) / 100
    actions.push({ id: 'over-ceiling', href: '#/budget', over, ceiling: budget.ceiling! })
  }
  if (spending.weeksOverDailyCap.length) {
    actions.push({ id: 'over-daily-cap', href: '#/budget', weeks: spending.weeksOverDailyCap, dailyCap: budget.dailyCap! })
  }
  for (const check of STAGE_IDS.map((area) => diagnostic(plan, area, today))) {
    if (check.state === 'investigate') {
      actions.push({
        id: 'diagnostic',
        href: '#/reports',
        area: check.area,
        spend: check.spendSinceQualifiedLead,
        threshold: check.threshold!,
        provisional: check.provisional,
        everLed: check.everLed,
      })
    } else if (check.state === 'unknown') {
      actions.push({ id: 'spend-unchecked', href: '#/reports', area: check.area, week: check.week!, missing: check.missing! })
    }
  }

  const limits = (['ceiling', 'dailyCap', 'targetCostPerQualifiedLead', 'maxAcquisitionCost'] as const).filter(
    (id) => budget[id] === null,
  )
  if (limits.length) actions.push({ id: 'limits', href: '#/budget', missing: limits })
  const blank = (['name', 'offer', 'serviceArea', 'qualifiedLead'] as const).filter((id) => !business[id].trim())
  if (blank.length) actions.push({ id: 'business', href: '#/setup', missing: blank })
  if (!launchDate) actions.push({ id: 'launch-date', href: '#/setup' })

  const open = CHECKLIST_IDS.map((id) => checklist[id]).filter((item) => !item.done)
  const overdue = open.filter((item) => item.due !== null && item.due < today)
  if (overdue.length) actions.push({ id: 'setup-overdue', href: '#/setup', count: overdue.length })
  // Within a week of launch, or after it, anything still unticked is pressing even without a due date.
  if (launchDate && daysBetween(today, launchDate) <= 7 && open.length > overdue.length) {
    actions.push({ id: 'setup-open', href: '#/setup', count: open.length - overdue.length })
  }

  const dates = postDates(launchDate)
  const posts = POST_IDS.flatMap((id) => {
    const date = dates[id]
    return date ? [{ date, status: plan.posts[id].status, inDays: daysBetween(today, date) }] : []
  })
  const due = posts
    .filter((p) => p.inDays >= 0 && p.inDays <= 7 && (p.status === 'idea' || p.status === 'drafted'))
    .map((p) => p.date)
    .sort()
  if (due.length) actions.push({ id: 'posts-due', href: '#/calendar', count: due.length, first: due[0]! })
  const late = overduePosts(plan, today)
  if (late.length) {
    const scheduled = late.filter((id) => plan.posts[id].status === 'scheduled').length
    actions.push({ id: 'posts-late', href: '#/calendar', count: late.length, scheduled })
  }

  if (launchDate) {
    const finished = planWeekStarts(launchDate)
      .map((start, index) => ({
        start,
        week: (index + 1) as WeekNumber,
        over: daysBetween(start, today) >= 7,
        records: plan.reports.filter((r) => r.weekStart === start),
      }))
      .filter((w) => w.over)
    // The first area runs from launch; a later one from its first record or the week it was added.
    const running = STAGE_IDS.slice(0, STAGE_IDS.indexOf(areas.current) + 1).flatMap((area, index) => {
      const first = sortReports(plan.reports.filter((r) => r.area === area))[0]?.weekStart
      const added = area === areas.current ? areas.currentSince : null
      const from = index === 0 ? launchDate : [first, added].filter((d) => d != null).sort()[0]
      return from ? [{ area, from }] : []
    })
    for (const { area, from } of running) {
      const missing = finished
        .filter((w) => w.start >= from && !w.records.some((r) => r.area === area))
        .map((w) => w.week)
      if (missing.length) {
        actions.push({ id: 'report-missing', href: '#/reports', weeks: missing, ...(running.length > 1 && { area }) })
      }
    }
    const incomplete = finished.filter((w) => w.records.some((r) => !r.complete)).map((w) => w.week)
    if (incomplete.length) actions.push({ id: 'report-incomplete', href: '#/reports', weeks: incomplete })
  }

  const unowned = open.filter((item) => !item.owner.trim()).length
  if (unowned) actions.push({ id: 'setup-unowned', href: '#/setup', count: unowned })

  const met = (id: string) => areaConditions(plan, areas.current).some((c) => c.id === id && c.state === 'met')
  if (areas.current === 'start' && !areas.trackingConfirmed && checklist.tracking.done) {
    actions.push({ id: 'confirm-tracking', href: '#/areas' })
  }
  if (areas.current === 'region' && !areas.capacityConfirmed && met('cost') && !spendBlockers(plan, today).length) {
    actions.push({ id: 'confirm-capacity', href: '#/areas' })
  }
  if (areas.current === 'country' && !areas.economicsConfirmed && met('sales')) {
    actions.push({ id: 'confirm-economics', href: '#/areas' })
  }
  const next = advanceableArea(plan, today)
  if (next) actions.push({ id: 'widen', href: '#/areas', area: next })

  return actions
}
