import type { MarketId, SampleLocale } from '../content/markets/types.ts'
import { mondayOf, type IsoDate } from '../domain/dates.ts'
import { allCityIds, sampleFor } from '../domain/market.ts'
import {
  clashingReport,
  sortReports,
  type AdCopyId,
  type LocaleText,
  type Areas,
  type Budget,
  type Business,
  type ChecklistEntry,
  type ChecklistId,
  type Plan,
  type Post,
  type PostId,
  type StageId,
  type WeeklyReport,
} from '../domain/plan.ts'

export interface Undo {
  /** What happened, for example "Plan reset". */
  label: string
  /** Puts back what was removed. null when that is no longer possible. */
  restore: ((plan: Plan) => Plan) | null
  /**
   * True when `restore` touches only what was removed, so later edits are safe and the offer can stay.
   * Otherwise it brings back a whole earlier plan and ends at the next change.
   */
  narrow: boolean
  /** Where focus goes once it has been put back. */
  focus?: string
}

export interface PlanState {
  plan: Plan
  undo: Undo | null
  /** Rises with every change made here; 0 means nothing needs saving. */
  revision: number
}

type PlanAction =
  | { type: 'edit'; change: (plan: Plan) => Plan }
  /** A destructive change, which supersedes any earlier offer to undo. */
  | {
      type: 'destroy'
      label: string
      change: (plan: Plan) => Plan
      restore?: (before: Plan, after: Plan) => (plan: Plan) => Plan
      focus?: string
    }
  | { type: 'undo' }
  | { type: 'dismissUndo' }
  /** The plan was changed in another tab; it is already saved. */
  | { type: 'sync'; plan: Plan }

export function planReducer(state: PlanState, action: PlanAction): PlanState {
  switch (action.type) {
    case 'edit': {
      const plan = action.change(state.plan)
      // Each market keeps its own plan, so a change can never turn one into another's.
      if (plan === state.plan || plan.market !== state.plan.market) return state
      return { plan, undo: state.undo?.narrow ? state.undo : null, revision: state.revision + 1 }
    }
    case 'destroy': {
      const before = state.plan
      const plan = action.change(before)
      if (plan === before || plan.market !== before.market) return state
      const undo: Undo = {
        label: action.label,
        restore: action.restore ? action.restore(before, plan) : () => before,
        narrow: Boolean(action.restore),
        focus: action.focus,
      }
      return { plan, undo, revision: state.revision + 1 }
    }
    case 'undo': {
      if (!state.undo?.restore) return state
      const plan = state.undo.restore(state.plan)
      if (plan === state.plan) {
        return { ...state, undo: { label: 'Not restored: it has been recorded again since', restore: null, narrow: true } }
      }
      return { plan, undo: null, revision: state.revision + 1 }
    }
    case 'dismissUndo':
      return { ...state, undo: null }
    case 'sync': {
      const keep = state.undo?.narrow && action.plan.id === state.plan.id
      return { plan: action.plan, undo: keep ? state.undo : null, revision: 0 }
    }
  }
}

/** One plan per market. The others stay exactly as they were, undo offers included. */
export interface Workspace {
  market: MarketId
  slots: Record<MarketId, PlanState>
}

type WorkspaceAction =
  | { type: 'switch'; market: MarketId }
  /** Replaces the plan of the market the new one belongs to, and shows that market. Can be undone. */
  | { type: 'replace'; plan: Plan; label: string }
  /** `market` is fixed when the change is made, so one arriving late still lands where it was meant. */
  | (PlanAction & { market: MarketId })

export function initialWorkspace(plans: Record<MarketId, Plan>, market: MarketId): Workspace {
  const slot = (plan: Plan): PlanState => ({ plan, undo: null, revision: 0 })
  return {
    market,
    slots: Object.fromEntries(Object.entries(plans).map(([id, plan]) => [id, slot(plan)])) as Workspace['slots'],
  }
}

export function workspaceReducer(state: Workspace, action: WorkspaceAction): Workspace {
  if (action.type === 'switch') return action.market === state.market ? state : { ...state, market: action.market }
  const market = action.type === 'replace' ? action.plan.market : action.market
  const slot = state.slots[market]
  const next = planReducer(
    slot,
    action.type === 'replace' ? { type: 'destroy', label: action.label, change: () => action.plan } : action,
  )
  const shown = action.type === 'replace' ? market : state.market
  return next === slot && shown === state.market ? state : { market: shown, slots: { ...state.slots, [market]: next } }
}

function worded(plan: Plan, own: LocaleText, value: string | null): LocaleText {
  const { locale } = sampleFor(plan)
  const { [locale]: _old, ...others } = own
  return value === null ? others : { ...others, [locale]: value }
}

export const changes = {
  /** Kept in the market's own order. Choosing none is refused, as is choosing where there are no cities. */
  startCities: (ids: readonly string[], today: IsoDate) => (plan: Plan): Plan => {
    const startCities = allCityIds(plan.market).filter((id) => ids.includes(id))
    if (!startCities.length || startCities.join() === plan.startCities.join()) return plan
    // Weeks already recorded covered other places, so they stop counting towards widening.
    const citiesSince = plan.reports.length ? mondayOf(today) : plan.areas.citiesSince
    return { ...plan, startCities, areas: { ...plan.areas, citiesSince } }
  },
  language: (language: SampleLocale) => (plan: Plan): Plan => ({ ...plan, language }),
  /** The wording in the language now shown; null goes back to its sample. */
  adText: (id: AdCopyId, value: string | null) => (plan: Plan): Plan => ({
    ...plan,
    adCopy: { ...plan.adCopy, [id]: worded(plan, plan.adCopy[id], value) },
  }),
  postText: (id: PostId, value: string | null) => (plan: Plan): Plan => ({
    ...plan,
    posts: { ...plan.posts, [id]: { ...plan.posts[id], text: worded(plan, plan.posts[id].text, value) } },
  }),
  /** Adds back the weeks that `before` had and `after` did not, unless their place has been taken. */
  restoreReport: (before: Plan, after: Plan) => {
    const removed = before.reports.filter((r) => !after.reports.some((a) => a.id === r.id))
    return (plan: Plan): Plan =>
      removed.some((r) => clashingReport(plan.reports, r) || plan.reports.some((p) => p.id === r.id))
        ? plan
        : { ...plan, reports: sortReports([...plan.reports, ...removed]) }
  },
  restoreArea: (before: Plan) => (plan: Plan): Plan => ({
    ...plan,
    areas: { ...plan.areas, current: before.areas.current, currentSince: before.areas.currentSince },
  }),
  business: (patch: Partial<Business>) => (plan: Plan): Plan => ({
    ...plan,
    business: { ...plan.business, ...patch },
  }),
  budget: (patch: Partial<Budget>) => (plan: Plan): Plan => ({ ...plan, budget: { ...plan.budget, ...patch } }),
  launchDate: (date: IsoDate | null) => (plan: Plan): Plan => ({
    ...plan,
    launchDate: date && mondayOf(date),
  }),
  checklist: (id: ChecklistId, patch: Partial<ChecklistEntry>) => (plan: Plan): Plan => ({
    ...plan,
    checklist: { ...plan.checklist, [id]: { ...plan.checklist[id], ...patch } },
  }),
  post: (id: PostId, patch: Partial<Omit<Post, 'text'>>) => (plan: Plan): Plan => ({
    ...plan,
    posts: { ...plan.posts, [id]: { ...plan.posts[id], ...patch } },
  }),
  areas: (patch: Partial<Areas>) => (plan: Plan): Plan => ({ ...plan, areas: { ...plan.areas, ...patch } }),
  /** Moves the plan to another area, noting the week so that earlier records are not counted again. */
  moveArea: (current: StageId, today: IsoDate) => (plan: Plan): Plan => ({
    ...plan,
    areas: { ...plan.areas, current, currentSince: mondayOf(today) },
  }),
  /** Adds or replaces by id. A second report for the same week and area is refused. */
  saveReport: (report: WeeklyReport) => (plan: Plan): Plan => {
    const next = { ...report, weekStart: mondayOf(report.weekStart) }
    if (clashingReport(plan.reports, next)) return plan
    return { ...plan, reports: sortReports([...plan.reports.filter((r) => r.id !== next.id), next]) }
  },
  deleteReport: (id: string) => (plan: Plan): Plan =>
    plan.reports.some((r) => r.id === id)
      ? { ...plan, reports: plan.reports.filter((r) => r.id !== id) }
      : plan,
}
