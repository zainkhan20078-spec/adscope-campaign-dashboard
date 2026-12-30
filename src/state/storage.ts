import { MARKET_IDS } from '../content/markets/index.ts'
import type { MarketId } from '../content/markets/types.ts'
import { isPlausibleDate, localIsoDate, type IsoDate } from '../domain/dates.ts'
import { countryInSentence } from '../domain/market.ts'
import { CHECKLIST_IDS, emptyPlan, type Plan } from '../domain/plan.ts'
import { parsePlan, serialisePlan } from '../domain/validate.ts'

/** One plan per market, so that a damaged or changed one cannot touch another. */
export const storageKey = (market: MarketId) => `catchment.plan.v1.${market}`
export const backupKey = (market: MarketId) => `${storageKey(market)}.backup`
/** The market last looked at. */
export const MARKET_KEY = 'catchment.market'

export function loadMarket(storage: PlanStorage | null): MarketId {
  try {
    const stored = storage?.getItem(MARKET_KEY)
    return MARKET_IDS.find((id) => id === stored) ?? 'uk'
  } catch {
    return 'uk'
  }
}

export const saveMarket = (storage: PlanStorage | null, market: MarketId) =>
  storage !== null && write(storage, MARKET_KEY, market)

/** Reads a stored or newly saved text as this market's plan. */
export function parseStored(raw: string, market: MarketId, today: IsoDate): ReturnType<typeof parsePlan> {
  const parsed = parsePlan(raw, { source: 'saved', lenient: true, today })
  return parsed.ok && parsed.plan.market !== market
    ? { ok: false, error: `It holds a plan for ${countryInSentence(parsed.plan.market)}, not ${countryInSentence(market)}.` }
    : parsed
}

export type PlanStorage = Pick<Storage, 'getItem' | 'setItem'>

export type StorageNotice =
  | { kind: 'unavailable' }
  /** The saved text could not be read. `raw` is that text, so it can be downloaded. */
  | { kind: 'unreadable'; raw: string; reason: string; backedUp: boolean }
  /**
   * Some saved dates are implausible. `removed` counts launch or area-change dates that had to be
   * taken out (the original is in `raw`); `kept` counts dates left in place to be corrected.
   */
  | { kind: 'dates'; raw: string; removed: number; kept: number; backedUp: boolean }
  /** Another tab saved something this copy cannot read, so this one stops writing over it. */
  | { kind: 'foreign'; raw: string; reason: string }

interface Loaded {
  plan: Plan
  notice: StorageNotice | null
  /** False when writing would not work, or would destroy text that could not be backed up. */
  canSave: boolean
}

/** Removes the dates that the plan's arithmetic cannot run on, and counts those left to correct. */
export function repairDates(plan: Plan, today: IsoDate) {
  const odd = (date: IsoDate | null) => date !== null && !isPlausibleDate(date, today)
  const launch = odd(plan.launchDate)
  const since = odd(plan.areas.currentSince)
  const cities = odd(plan.areas.citiesSince)
  return {
    plan:
      launch || since || cities
        ? {
            ...plan,
            launchDate: launch ? null : plan.launchDate,
            areas: {
              ...plan.areas,
              ...(since && { currentSince: null }),
              ...(cities && { citiesSince: null }),
            },
          }
        : plan,
    removed: Number(launch) + Number(since) + Number(cities),
    kept:
      plan.reports.filter((r) => odd(r.weekStart)).length + CHECKLIST_IDS.filter((id) => odd(plan.checklist[id].due)).length,
  }
}

export function loadPlan(storage: PlanStorage | null, market: MarketId, today: IsoDate = localIsoDate(new Date())): Loaded {
  const memory: Loaded = { plan: emptyPlan(market), notice: { kind: 'unavailable' }, canSave: false }
  if (!storage) return memory
  let raw: string | null
  try {
    raw = storage.getItem(storageKey(market))
  } catch {
    return memory
  }
  if (raw === null) return { plan: emptyPlan(market), notice: null, canSave: true }

  const parsed = parseStored(raw, market, today)
  if (parsed.ok) {
    const { plan, removed, kept } = repairDates(parsed.plan, today)
    if (!removed && !kept) return { plan, notice: null, canSave: true }
    const backedUp = removed === 0 || write(storage, backupKey(market), raw)
    return { plan, notice: { kind: 'dates', raw, removed, kept, backedUp }, canSave: backedUp }
  }

  const backedUp = write(storage, backupKey(market), raw)
  return {
    plan: emptyPlan(market),
    notice: { kind: 'unreadable', raw, reason: parsed.error, backedUp },
    canSave: backedUp,
  }
}

function write(storage: PlanStorage, key: string, value: string) {
  try {
    storage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export const savePlan = (storage: PlanStorage | null, plan: Plan) =>
  storage !== null && write(storage, storageKey(plan.market), serialisePlan(plan))

/** Reading `localStorage` itself throws when the browser blocks it. */
export function browserStorage(): PlanStorage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}
