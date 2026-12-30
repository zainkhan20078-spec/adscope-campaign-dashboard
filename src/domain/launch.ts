import type { IsoDate } from './dates.ts'
import { postDates, splitByWindow } from './metrics.ts'
import { POST_IDS, type Plan, type WeeklyReport } from './plan.ts'

export interface LaunchMove {
  from: IsoDate | null
  to: IsoDate | null
  /** Records counted in the 28 days now that would no longer be, and the reverse. */
  leaving: WeeklyReport[]
  joining: WeeklyReport[]
  /** Records dated before the new launch, which stop counting towards widening. */
  beforeLaunch: number
  published: number
  /** Published posts whose new date would be in the future. */
  publishedAhead: number
  firstPost: IsoDate | null
  lastPost: IsoDate | null
}

/** What changing the launch date would do, or null when there is nothing recorded for it to disturb. */
export function launchMove(plan: Plan, to: IsoDate | null, today: IsoDate): LaunchMove | null {
  if (to === plan.launchDate) return null
  const published = POST_IDS.filter((id) => plan.posts[id].status === 'published')
  if (!plan.reports.length && !published.length) return null

  const moved = { ...plan, launchDate: to }
  const before = new Set(splitByWindow(plan, today).inside.map((r) => r.id))
  const after = new Set(splitByWindow(moved, today).inside.map((r) => r.id))
  const dates = postDates(to)
  const all = POST_IDS.flatMap((id) => dates[id] ?? []).sort()

  return {
    from: plan.launchDate,
    to,
    leaving: plan.reports.filter((r) => before.has(r.id) && !after.has(r.id)),
    joining: plan.reports.filter((r) => !before.has(r.id) && after.has(r.id)),
    beforeLaunch: to ? plan.reports.filter((r) => r.weekStart < to).length : 0,
    published: published.length,
    publishedAhead: published.filter((id) => dates[id] !== null && dates[id]! > today).length,
    firstPost: all[0] ?? null,
    lastPost: all.at(-1) ?? null,
  }
}
