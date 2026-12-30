import { addDays, mondayOf, type IsoDate } from './dates.ts'
import { planWeekNumber, postDates } from './metrics.ts'
import { POST_IDS, POST_STATUSES, recordOf, type Plan, type PostId, type PostStatus, type WeekNumber } from './plan.ts'

/**
 * A post is `overdue` once its date has passed and it is not marked published, scheduled ones included:
 * scheduling is not proof that it went out. Every screen that counts late posts uses this rule.
 */
export type Due = 'overdue' | 'today' | null

export function dueState(date: IsoDate | null, status: PostStatus, today: IsoDate): Due {
  if (date === null || status === 'published' || date > today) return null
  return date === today ? 'today' : 'overdue'
}

export interface ScheduledPost {
  id: PostId
  date: IsoDate | null
  due: Due
}

export function schedule(plan: Plan, today: IsoDate): Record<PostId, ScheduledPost> {
  const dates = postDates(plan.launchDate)
  return recordOf(POST_IDS, (id) => ({ id, date: dates[id], due: dueState(dates[id], plan.posts[id].status, today) }))
}

export type PostFilter = 'all' | 'overdue' | PostStatus

export const matchesFilter = (filter: PostFilter, status: PostStatus, due: Due) =>
  filter === 'all' || (filter === 'overdue' ? due === 'overdue' : status === filter)

export function overduePosts(plan: Plan, today: IsoDate): PostId[] {
  const posts = schedule(plan, today)
  return POST_IDS.filter((id) => posts[id].due === 'overdue')
}

export function postCounts(plan: Plan, today: IsoDate): Record<PostFilter, number> {
  const posts = schedule(plan, today)
  return recordOf(['all', ...POST_STATUSES, 'overdue'] as const, (filter) =>
    filter === 'overdue'
      ? overduePosts(plan, today).length
      : POST_IDS.filter((id) => matchesFilter(filter, plan.posts[id].status, posts[id].due)).length,
  )
}

/** The plan week containing today, or null outside the four weeks. */
export const currentPlanWeek = (launchDate: IsoDate | null, today: IsoDate): WeekNumber | null =>
  planWeekNumber(launchDate, mondayOf(today))

/** The Monday and Sunday of a plan week. */
export function weekSpan(launchDate: IsoDate, week: WeekNumber): [IsoDate, IsoDate] {
  const start = addDays(launchDate, (week - 1) * 7)
  return [start, addDays(start, 6)]
}
