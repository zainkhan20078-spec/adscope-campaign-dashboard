import { markets } from '../content/markets/index.ts'
import type { MarketId } from '../content/markets/types.ts'
import { addDays, mondayOf, type IsoDate } from './dates.ts'
import { CHECKLIST_IDS, emptyPlan, emptyReport, type Plan, type PostStatus } from './plan.ts'

/** The market's fictional business three complete weeks into its plan, dated relative to `today`. */
export function examplePlan(market: MarketId, today: IsoDate): Plan {
  const { business, startCities, budget, weeks } = markets[market].example
  const launch = addDays(mondayOf(today), -21)
  const plan = emptyPlan(market)

  plan.isExample = true
  plan.business = { ...business }
  plan.startCities = [...startCities]
  plan.launchDate = launch
  plan.budget = { ...budget }
  for (const [index, id] of CHECKLIST_IDS.entries()) {
    plan.checklist[id] = { done: true, owner: index % 2 ? 'Sam' : 'Priya', due: addDays(launch, index - 10) }
  }
  for (const id of Object.keys(plan.posts) as (keyof Plan['posts'])[]) {
    const week = Number(id[1])
    const status: PostStatus = week < 4 ? 'published' : id.endsWith('mon') ? 'scheduled' : 'drafted'
    plan.posts[id] = { text: {}, status, owner: id.endsWith('paid') ? 'Sam' : 'Priya' }
  }
  plan.areas.trackingConfirmed = true
  plan.reports = weeks.map(({ values, notes }, index) => ({
    ...emptyReport(`example-week-${index + 1}`, addDays(launch, index * 7), 'start'),
    ...values,
    notes: { ...notes },
    complete: true,
  }))
  return plan
}
