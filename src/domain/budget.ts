import type { MarketId } from '../content/markets/types.ts'
import { formatMoney, formatNumber, formatPercent } from './format.ts'
import { PLAN_DAYS } from './metrics.ts'
import type { Budget } from './plan.ts'

/** A figure worked out from the inputs, with its working, or the inputs it still needs. */
export type Result<T = number> = { ok: true; value: T; working: string } | { ok: false; needs: string }

const needs = (needs: string) => ({ ok: false as const, needs })
const result = <T>(value: T, working: string) => ({ ok: true as const, value, working })
const pence = (value: number) => Math.round(value * 100) / 100

export function averagePerDay({ ceiling }: Budget, market: MarketId): Result {
  if (ceiling === null) return needs('Enter a spend ceiling.')
  return result(pence(ceiling / PLAN_DAYS), `${formatMoney(ceiling, market)} ÷ ${PLAN_DAYS} days`)
}

interface CapReach {
  /** Spend if every one of the 28 days used the whole cap. */
  total: number
  exceedsCeiling: boolean
  /** The day the ceiling would be reached at the cap, when it would be passed. */
  reachedOnDay: number | null
}

export function capOverPlan({ ceiling, dailyCap }: Budget, market: MarketId): Result<CapReach> {
  const money = (n: number) => formatMoney(n, market)
  if (dailyCap === null) return needs(ceiling === null ? 'Enter a daily cap and a spend ceiling.' : 'Enter a daily cap.')
  if (ceiling === null) return needs('Enter a spend ceiling to compare the cap with it.')
  const total = pence(dailyCap * PLAN_DAYS)
  const exceedsCeiling = total > ceiling
  const reachedOnDay = exceedsCeiling ? Math.max(1, Math.ceil(ceiling / dailyCap - 1e-9)) : null
  const sum = `${money(dailyCap)} × ${PLAN_DAYS} days = ${money(total)}`
  return result(
    { total, exceedsCeiling, reachedOnDay },
    exceedsCeiling
      ? `${sum}. At the full cap every day, the ${money(ceiling)} ceiling is reached on day ${reachedOnDay}.`
      : `${sum}, which stays within the ${money(ceiling)} ceiling.`,
  )
}

export function testSplit({ ceiling, mainShare }: Budget, market: MarketId): Result<{ main: number; challenger: number }> {
  if (ceiling === null) return needs('Enter a spend ceiling.')
  const main = pence((ceiling * mainShare) / 100)
  const challenger = pence(ceiling - main)
  return result(
    { main, challenger },
    `${formatNumber(mainShare, market)}% and ${formatNumber(pence(100 - mainShare), market)}% of ${formatMoney(ceiling, market)}`,
  )
}

export function leadsAtTarget({ ceiling, targetCostPerQualifiedLead: target }: Budget, market: MarketId): Result {
  if (ceiling === null || target === null) {
    return needs(
      ceiling === null && target === null
        ? 'Enter a spend ceiling and a target cost per qualified lead.'
        : ceiling === null
          ? 'Enter a spend ceiling.'
          : 'Enter a target cost per qualified lead.',
    )
  }
  if (target === 0) return needs(`Enter a target cost above ${formatMoney(0, market)}.`)
  const leads = Math.floor(ceiling / target + 1e-9)
  return result(leads, `${formatMoney(ceiling, market)} ÷ ${formatMoney(target, market)}, rounded down`)
}

/** The share of qualified leads that must buy for a sale to cost no more than the maximum. */
export function leadToSaleRate(budget: Budget, market: MarketId): Result {
  const { targetCostPerQualifiedLead: target, maxAcquisitionCost: max } = budget
  if (target === null || max === null) {
    return needs(
      target === null && max === null
        ? 'Enter a target cost per qualified lead and a maximum acquisition cost.'
        : target === null
          ? 'Enter a target cost per qualified lead.'
          : 'Enter a maximum acquisition cost.',
    )
  }
  if (max === 0) return needs(`Enter a maximum acquisition cost above ${formatMoney(0, market)}.`)
  if (target > max) return needs('No rate is enough while a qualified lead may cost more than a customer.')
  const rate = target / max
  return result(rate, `${formatMoney(target, market)} ÷ ${formatMoney(max, market)}: at least ${formatPercent(rate, market)} of qualified leads must buy`)
}

export function investigationSpend({ targetCostPerQualifiedLead: target }: Budget, market: MarketId): Result {
  if (target === null) return needs('Enter a target cost per qualified lead.')
  return result(pence(target * 2), `2 × ${formatMoney(target, market)} without a qualified lead`)
}

/** The ceiling shared evenly between the start cities: what each gets over the plan, and a day. */
export function perCity({ ceiling }: Budget, cities: number): Result<{ total: number; daily: number }> {
  if (ceiling === null) return needs('Enter a spend ceiling.')
  return result({ total: pence(ceiling / cities), daily: pence(ceiling / cities / PLAN_DAYS) }, '')
}

interface BudgetWarning {
  id: string
  text: string
}

/** Inputs that cannot all hold, or that would leave part of the plan without money. */
export function budgetWarnings(budget: Budget, market: MarketId): BudgetWarning[] {
  const money = (n: number) => formatMoney(n, market)
  const { ceiling, dailyCap, targetCostPerQualifiedLead: target, maxAcquisitionCost: max, mainShare } = budget
  const found: BudgetWarning[] = []
  const warn = (id: string, text: string) => found.push({ id, text })

  if (ceiling === 0) warn('zero-ceiling', `The spend ceiling is ${money(0)}, so no ads can run.`)
  if (dailyCap === 0) warn('zero-cap', `The daily cap is ${money(0)}, so no ads can run.`)
  if (target === 0) warn('zero-target', `A target of ${money(0)} per qualified lead cannot be met by paid ads.`)
  if (max === 0) warn('zero-acquisition', `A maximum acquisition cost of ${money(0)} cannot be met by paid ads.`)
  if (dailyCap !== null && ceiling !== null && ceiling > 0 && dailyCap > ceiling) {
    warn('cap-over-ceiling', `One day at the ${money(dailyCap)} cap would pass the ${money(ceiling)} ceiling.`)
  }
  if (target !== null && max !== null && max > 0 && target > max) {
    warn(
      'target-over-acquisition',
      `A qualified lead at ${money(target)} already costs more than the ${money(max)} maximum for a customer. Lower the target or raise the maximum.`,
    )
  }
  if (target !== null && ceiling !== null && ceiling > 0 && target > 0 && target * 2 > ceiling) {
    warn(
      'target-over-ceiling',
      target > ceiling
        ? `The ceiling is smaller than the target for one qualified lead.`
        : `The ceiling runs out before spend reaches twice the target, so there is no room to investigate and adjust.`,
    )
  }
  if (max !== null && ceiling !== null && ceiling > 0 && max > ceiling) {
    warn('acquisition-over-ceiling', `The maximum acquisition cost is more than the whole ${money(ceiling)} ceiling.`)
  }
  if (mainShare < 50) warn('share', 'The challenger gets more than the main test. Check the main test share.')
  return found
}
