import { addDays, formatDate, isPlausibleDate, localIsoDate, type IsoDate } from './dates.ts'
import { formatMoney } from './format.ts'
import { stageArea } from './market.ts'
import { costPerQualifiedLead, overallMetric, pacing } from './metrics.ts'
import { sortReports, STAGE_IDS, type Plan, type StageId, type WeeklyReport } from './plan.ts'

export type ConditionState = 'met' | 'unmet' | 'needs-data'

export interface Condition {
  id: 'tracking' | 'cost' | 'capacity' | 'economics' | 'sales' | 'acquisition' | 'spend-limit' | 'spend-check'
  label: string
  state: ConditionState
  detail: string
  /** Where the reader can change the answer. */
  fixHref: string
}

const confirmation = (
  id: Condition['id'],
  label: string,
  confirmed: boolean,
  yes: string,
  no: string,
): Condition => ({
  id,
  label,
  state: confirmed ? 'met' : 'unmet',
  detail: confirmed ? yes : no,
  fixHref: '#/areas',
})


const todayHere = () => localIsoDate(new Date())

/**
 * The Monday from which an area's weeks count towards widening. Weeks before launch never count. Weeks
 * from before the plan last moved, or before the start cities last changed, do not count for the current
 * area or any later one, so an old pass cannot be used again for somewhere else.
 */
export function countedFrom(plan: Plan, area: StageId): IsoDate | null {
  const { current, currentSince, citiesSince } = plan.areas
  const applies = STAGE_IDS.indexOf(area) >= STAGE_IDS.indexOf(current)
  const dates = [plan.launchDate, applies ? currentSince : null, applies ? citiesSince : null]
  return dates.filter((d) => d !== null).sort().at(-1) ?? null
}

/** The two most recent complete weeks in an area must be consecutive and both within target. */
function costCondition(plan: Plan, area: StageId, today: IsoDate): Condition {
  const target = plan.budget.targetCostPerQualifiedLead
  const { market } = plan
  const where = stageArea(market, area).inSentence
  const day = (date: IsoDate) => formatDate(date, market)
  const money = (value: number | null) => formatMoney(value, market)
  const weekName = (weekStart: IsoDate) => `week of ${day(weekStart)}`
  const label = `Two consecutive weeks in ${where} within the target cost per qualified lead`
  const since = countedFrom(plan, area)
  const why =
    since === plan.launchDate
      ? 'the plan launches that week'
      : since === plan.areas.citiesSince
        ? 'the start cities changed that week'
        : 'the area changed that week'
  const excluded = since !== null && plan.reports.some((r) => r.area === area && r.weekStart < since)
  const limit =
    since && (excluded || since !== plan.launchDate) ? ` Only weeks from ${day(since)} count, because ${why}.` : ''
  const result = (state: ConditionState, detail: string, fixHref = '#/reports'): Condition => ({
    id: 'cost',
    label,
    state,
    detail: fixHref === '#/budget' ? detail : detail + limit,
    fixHref,
  })

  if (target === null) return result('needs-data', 'Set a target cost per qualified lead.', '#/budget')

  const complete = sortReports(
    plan.reports.filter(
      (r) => r.area === area && r.complete && isPlausibleDate(r.weekStart, today) && (since === null || r.weekStart >= since),
    ),
  )
  if (complete.length < 2) {
    const have = complete.length === 0 ? 'No complete' : 'Only one complete'
    return result('needs-data', `${have} week in ${where} is recorded. Two in a row are needed.`)
  }

  const [earlier, later] = complete.slice(-2) as [WeeklyReport, WeeklyReport]
  if (addDays(earlier.weekStart, 7) !== later.weekStart) {
    return result(
      'needs-data',
      `The latest complete weeks (${day(earlier.weekStart)} and ${day(later.weekStart)}) are not consecutive.`,
    )
  }

  const pair = [earlier, later]
  const unrecorded = pair.find((r) => r.spend === null || r.qualifiedLeads === null)
  // A recorded miss decides the answer even if the other week still lacks a figure.
  const miss = pair.find(
    (r) =>
      r.qualifiedLeads === 0 ||
      // The tolerance keeps a cost exactly on target from failing on binary rounding.
      (r.spend !== null && r.qualifiedLeads !== null && r.spend > target * r.qualifiedLeads + 1e-9),
  )
  if (miss) {
    const cost = costPerQualifiedLead(miss)
    return result(
      'unmet',
      cost === null
        ? `No qualified leads in the ${weekName(miss.weekStart)}.`
        : `The ${weekName(miss.weekStart)} cost ${money(cost)} per qualified lead, above ${money(target)}.`,
    )
  }
  if (unrecorded) {
    return result('needs-data', `Record spend and qualified leads for the ${weekName(unrecorded.weekStart)}.`)
  }
  return result(
    'met',
    `${money(costPerQualifiedLead(earlier))} and ${money(costPerQualifiedLead(later))} against a target of ${money(target)}.`,
  )
}

function stageConditions(plan: Plan, area: StageId, today: IsoDate): Condition[] {
  const { trackingConfirmed, capacityConfirmed, economicsConfirmed } = plan.areas
  if (area === 'start') {
    return [
      confirmation('tracking', 'Tracking is reliable', trackingConfirmed, 'You confirmed tracking.', 'Test tracking, then confirm it.'),
      costCondition(plan, 'start', today),
    ]
  }
  if (area === 'region') {
    return [
      costCondition(plan, 'region', today),
      confirmation('capacity', 'Sales capacity can take more leads', capacityConfirmed, 'You confirmed capacity.', 'Confirm the team can follow up more leads.'),
    ]
  }
  const sold = plan.reports.some((r) => (r.sales ?? 0) > 0 && (r.revenue ?? 0) > 0)
  const max = plan.budget.maxAcquisitionCost
  const cost = overallMetric(plan.reports, 'acquisitionCost')
  const tooDear: Condition[] =
    max !== null && cost !== null && cost > max + 1e-9
      ? [
          {
            id: 'acquisition',
            label: 'Acquisition cost is within the maximum',
            state: 'unmet',
            detail: `Recorded weeks cost ${formatMoney(cost, plan.market)} per sale, above ${formatMoney(max, plan.market)}.`,
            fixHref: '#/reports',
          },
        ]
      : []
  return [
    confirmation('economics', 'Regional economics remain viable', economicsConfirmed, 'You confirmed the economics.', 'Check margins and acquisition cost, then confirm.'),
    {
      id: 'sales',
      label: 'Sales and revenue are recorded',
      state: sold ? 'met' : 'needs-data',
      detail: sold ? 'At least one week records sales and revenue.' : 'Record sales and revenue in a weekly report.',
      fixHref: '#/reports',
    },
    ...tooDear,
  ]
}

/** What in the spending itself rules out widening. Listed only while it applies. */
export function spendBlockers(plan: Plan, today: IsoDate): Condition[] {
  const out: Condition[] = []
  const { ceiling, totalSpend } = pacing(plan, today)
  if (ceiling !== null && totalSpend > ceiling) {
    out.push({
      id: 'spend-limit',
      label: 'Recorded spend is within the ceiling',
      state: 'unmet',
      detail: `${formatMoney(totalSpend, plan.market)} is recorded against a ceiling of ${formatMoney(ceiling, plan.market)}.`,
      fixHref: '#/budget',
    })
  }
  const checks = STAGE_IDS.map((area) => diagnostic(plan, area, today))
  const bad = checks.find((c) => c.state === 'investigate') ?? checks.find((c) => c.state === 'unknown')
  if (bad) {
    const where = stageArea(plan.market, bad.area).inSentence
    out.push({
      id: 'spend-check',
      label: 'The spend check is clear',
      state: bad.state === 'investigate' ? 'unmet' : 'needs-data',
      detail:
        bad.state === 'investigate'
          ? `${formatMoney(bad.spendSinceQualifiedLead, plan.market)} spent in ${where} without a qualified lead. Look into it first.`
          : `The check cannot be made for ${where}. Complete the figures for the week of ${formatDate(bad.week!, plan.market)}.`,
      fixHref: '#/reports',
    })
  }
  return out
}

/**
 * The conditions attached to an area: what must hold to widen beyond it, and what must stay true for
 * the widest area to be viable. Meeting them changes nothing by itself.
 */
export function areaConditions(plan: Plan, area: StageId, today: IsoDate = todayHere()): Condition[] {
  const own = stageConditions(plan, area, today)
  return area === plan.areas.current ? [...own, ...spendBlockers(plan, today)] : own
}

const allMet = (conditions: readonly Condition[]) => conditions.every((c) => c.state === 'met')

export const nextArea = (area: StageId): StageId | null => STAGE_IDS[STAGE_IDS.indexOf(area) + 1] ?? null

/** The area the reader may now move to, or null. The move itself needs their confirmation. */
export function advanceableArea(plan: Plan, today: IsoDate = todayHere()): StageId | null {
  const next = nextArea(plan.areas.current)
  return next && allMet(areaConditions(plan, plan.areas.current, today)) ? next : null
}

export interface Diagnostic {
  /**
   * `investigate` is a prompt to look, not proof that anything has failed. `unknown` means money is
   * recorded that the check cannot place: it is never shown as clear.
   */
  state: 'no-target' | 'no-data' | 'unknown' | 'ok' | 'investigate'
  area: StageId
  spendSinceQualifiedLead: number
  /** Twice the target cost per qualified lead. */
  threshold: number | null
  /** The figure includes a week that has not finished. */
  provisional: boolean
  /** Whether any counted week had a qualified lead. */
  everLed: boolean
  /** For `unknown`: the week that stops the check, and what is wrong with it. */
  week: IsoDate | null
  missing: 'leads' | 'spend' | 'date' | null
}

/**
 * Spend in an area since its last qualified lead. Every week with both figures counts. A week still
 * running counts once its spend reaches the threshold, to allow for reporting lag.
 */
export function diagnostic(plan: Plan, area: StageId = plan.areas.current, today: IsoDate = todayHere()): Diagnostic {
  const target = plan.budget.targetCostPerQualifiedLead
  const threshold = target === null ? null : target * 2
  let spend = 0
  let counted = 0
  let provisional = false
  let everLed = false
  let gap: Pick<Diagnostic, 'week' | 'missing'> | null = null

  const here = sortReports(plan.reports.filter((r) => r.area === area)).reverse()
  const odd = here.find((r) => !isPlausibleDate(r.weekStart, today) && (r.spend ?? 0) > 0)
  if (odd) gap = { week: odd.weekStart, missing: 'date' }

  for (const report of here) {
    if (!isPlausibleDate(report.weekStart, today)) continue
    const { qualifiedLeads: leads, spend: cost } = report
    if ((leads ?? 0) > 0) {
      counted += 1
      everLed = true
      break
    }
    if (leads === null) {
      if ((cost ?? 0) > 0) gap ??= { week: report.weekStart, missing: 'leads' }
      continue
    }
    if (cost === null) {
      gap ??= { week: report.weekStart, missing: 'spend' }
      continue
    }
    const running = !report.complete && addDays(report.weekStart, 6) >= today
    if (running && (threshold === null || cost <= 0 || cost < threshold)) continue
    provisional ||= running
    spend += cost
    counted += 1
  }

  const state =
    threshold === null
      ? 'no-target'
      : spend > 0 && spend >= threshold
        ? 'investigate'
        : gap
          ? 'unknown'
          : counted === 0
            ? 'no-data'
            : 'ok'
  return {
    state,
    area,
    spendSinceQualifiedLead: Math.round(spend * 100) / 100,
    threshold,
    provisional: state === 'investigate' && provisional,
    everLed,
    week: state === 'unknown' ? gap!.week : null,
    missing: state === 'unknown' ? gap!.missing : null,
  }
}
