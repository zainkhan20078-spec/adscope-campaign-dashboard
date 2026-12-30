import { formatDate } from '../domain/dates.ts'
import { formatMoney } from '../domain/format.ts'
import { stageArea } from '../domain/market.ts'
import type { MarketId } from './markets/types.ts'
import { uncheckedText } from './reports.ts'
import type { BusinessId, Headline, LimitId, NextAction, PlanPosition } from '../domain/overview.ts'
import type { WeekNumber } from '../domain/plan.ts'

export const overview = {
  unnamed: 'Unnamed business',
  emptyTitle: 'Plan the first month before you spend on it',
  emptyBody: [
    'Catchment helps you set spending limits, prepare, plan posts and record each week, then decide whether to widen the area your ads reach.',
    'It has no connection to Meta: nothing here publishes, schedules or pays for an ad. You carry the plan out yourself.',
    'What you enter stays in this browser. Export the plan to keep a copy or move it.',
  ],
  start: 'Start your plan',
  example: 'Explore with example data',
  figuresLabel: 'Key figures',
  actionsTitle: 'Next actions',
  nothingTitle: 'Nothing needs doing right now',
  nothingBody: 'Limits, setup, posts and weekly records are up to date.',
  dailyChecks: 'Every business day: check delivery, broken links, rejected ads, tracking, pacing and lead routing.',
  marketTitle: 'Where will you advertise?',
  marketNote: 'Each country has its own plan, in its own currency. You can switch at any time from the menu.',
  marketSaved: 'Plan saved',
  areaTitle: (area: string) => `Current area: ${area}`,
  areaLink: 'Review areas',
} as const

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

const list = (items: readonly string[]) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

const weekList = (weeks: readonly WeekNumber[]) => `${weeks.length === 1 ? 'week' : 'weeks'} ${list(weeks.map(String))}`

export function positionText(position: PlanPosition, m: MarketId): string {
  switch (position.kind) {
    case 'unset':
      return 'No launch date set'
    case 'before':
      return `Starts in ${count(position.days, 'day')}, on ${formatDate(position.start, m, 'weekday')}`
    case 'running':
      return `Week ${position.week} of 4, ${formatDate(position.start, m)} to ${formatDate(position.end, m)}`
    case 'ended':
      return `Ended ${count(position.days, 'day')} ago, on ${formatDate(position.end, m, 'weekday')}`
  }
}

export const figureText = {
  spend: {
    label: 'Spend',
    note: (h: Headline, m: MarketId) => {
      const against = h.ceiling === null ? 'No ceiling set' : `of ${formatMoney(h.ceiling, m)} ceiling`
      if (h.spend === null) return `${against}. No spend recorded in the 28 days.`
      return h.spendRecords < h.records ? `${against}. ${h.records - h.spendRecords} of ${h.records} records have no spend figure.` : against
    },
  },
  leads: {
    label: 'Qualified leads',
    note: (h: Headline) => {
      if (h.qualifiedLeads === null) return 'Record them in a weekly report.'
      const from =
        h.leadRecords < h.records
          ? `From ${h.leadRecords} of ${h.records} weekly records`
          : `From ${count(h.leadRecords, 'weekly record')}`
      return h.unfinishedRecords ? `${from}, including unfinished ones` : from
    },
  },
  cost: {
    label: 'Cost per qualified lead',
    note: (h: Headline, m: MarketId) => {
      const target = h.target === null ? 'No target set' : `Target ${formatMoney(h.target, m)}`
      if (h.cost === null) {
        if (h.costRecords) return `${target}. No qualified leads yet, so there is no cost to show.`
        return `${target}. Record spend and qualified leads.`
      }
      const verdict = h.target === null ? target : `${h.overTarget ? 'Above' : 'Within'} the ${formatMoney(h.target, m)} target`
      return h.costRecords < h.spendRecords ? `${verdict}. From ${h.costRecords} of ${h.spendRecords} records with spend.` : verdict
    },
  },
  roas: {
    label: 'Return on ad spend',
    note: (h: Headline) => {
      if (h.roas === null) return 'Record revenue and spend. It is revenue, not profit.'
      const basis = 'Revenue ÷ spend, not profit'
      return h.returnRecords < h.spendRecords
        ? `${basis}. From ${h.returnRecords} of ${h.spendRecords} records with spend.`
        : basis
    },
  },
} as const

const limitNames: Record<LimitId, string> = {
  ceiling: 'spend ceiling',
  dailyCap: 'daily cap',
  targetCostPerQualifiedLead: 'target cost per qualified lead',
  maxAcquisitionCost: 'acquisition ceiling',
}

const businessNames: Record<BusinessId, string> = {
  name: 'business name',
  offer: 'offer',
  serviceArea: 'service area',
  qualifiedLead: 'what counts as a qualified lead',
}

type Urgency = 'bad' | 'warn' | 'neutral' | 'good'

interface ActionText {
  tag: string
  tone: Urgency
  title: string
  detail: string
}

export const destinations: Record<string, string> = {
  '#/setup': 'Setup',
  '#/budget': 'Budget',
  '#/calendar': 'Calendar',
  '#/reports': 'Reports',
  '#/areas': 'Areas',
}

function lateDetail(late: number, scheduled: number) {
  if (scheduled === 0) return 'Publish what is still wanted, then update the status on the calendar.'
  if (scheduled === late) {
    return late === 1
      ? 'It was scheduled: check it went out and mark it published.'
      : 'They were scheduled: check they went out and mark them published.'
  }
  return `${scheduled} ${scheduled === 1 ? 'was' : 'were'} scheduled: check ${scheduled === 1 ? 'it' : 'they'} went out and mark ${scheduled === 1 ? 'it' : 'them'} published. Update the status of the rest.`
}

export function actionText(action: NextAction, m: MarketId): ActionText {
  const money = (value: number) => formatMoney(value, m)
  const day = (date: string) => formatDate(date, m, 'weekday')
  const within = (area: Parameters<typeof stageArea>[1]) => stageArea(m, area).inSentence
  const text = (tone: Urgency, tag: string, title: string, detail: string): ActionText => ({ tone, tag, title, detail })
  switch (action.id) {
    case 'over-ceiling':
      return text('bad', 'Over limit', `Spend is ${money(action.over)} over the ${money(action.ceiling)} ceiling`, 'Pause spend outside approved limits and agree any new total first.')
    case 'over-daily-cap':
      return text('bad', 'Over limit', `Spend in ${weekList(action.weeks)} was above the daily cap`, `More than seven days at ${money(action.dailyCap)}. Check the caps set in Meta Ads Manager.`)
    case 'diagnostic':
      return text('warn', 'Investigate', `${money(action.spend)} spent in ${within(action.area)} ${action.everLed ? 'since the last qualified lead' : 'with no qualified lead recorded'}`, `At least twice the target (${money(action.threshold)}).${action.provisional ? ' Provisional: the week has not finished.' : ''} A reason to check creative, offer, tracking and follow-up, not proof of failure.`)
    case 'spend-unchecked':
      return text('warn', 'Not checked', `The spend check cannot be made for ${within(action.area)}`, uncheckedText(action.week, action.missing, m))
    case 'limits':
      return text('warn', 'Before spending', 'Set your spending limits', `Still missing: ${list(action.missing.map((id) => limitNames[id]))}.`)
    case 'business':
      return text('warn', 'Before launch', 'Describe the business', `Still missing: ${list(action.missing.map((id) => businessNames[id]))}.`)
    case 'launch-date':
      return text('neutral', 'Before launch', 'Choose a launch date', 'Posts, pacing and weekly records are dated from it.')
    case 'setup-overdue':
      return text('bad', 'Overdue', `${count(action.count, 'setup item is', 'setup items are')} past the due date`, action.count === 1 ? 'Finish it or agree a new date.' : 'Finish them or agree new dates.')
    case 'setup-open':
      return text('warn', 'Before launch', `${count(action.count, 'setup item is', 'setup items are')} not yet marked done`, 'Launch is within a week or has passed.')
    case 'setup-unowned':
      return text('neutral', 'Unassigned', `${count(action.count, 'setup item has', 'setup items have')} no owner`, action.count === 1 ? 'Name who will do it.' : 'Name who will do each one.')
    case 'posts-due':
      return text('warn', 'This week', `${count(action.count, 'post')} due in the next 7 days ${action.count === 1 ? 'is' : 'are'} not approved`, `The first is dated ${day(action.first)}.`)
    case 'posts-late':
      return text('warn', 'Date passed', `${count(action.count, 'post')} past ${action.count === 1 ? 'its' : 'their'} date ${action.count === 1 ? 'is' : 'are'} not marked published`, lateDetail(action.count, action.scheduled))
    case 'report-missing':
      return text('warn', 'Not recorded', `Record ${weekList(action.weeks)}${action.area ? ` for ${within(action.area)}` : ''}`, `${action.weeks.length === 1 ? 'It has' : 'They have'} finished with no weekly report.`)
    case 'report-incomplete':
      return text('neutral', 'Unfinished', `Complete the record for ${weekList(action.weeks)}`, 'Only complete weeks count for widening.')
    case 'confirm-tracking':
      return text('good', 'Ready', 'Confirm that tracking is reliable', 'The tracking test is marked done in Setup.')
    case 'confirm-capacity':
      return text('good', 'Ready', 'Confirm the team can take more leads', `Cost in ${within('region')} is within target.`)
    case 'confirm-economics':
      return text('good', 'Ready', 'Confirm regional economics remain viable', 'Sales and revenue are recorded.')
    case 'widen':
      return text('good', 'Ready', `Decide whether to widen to ${within(action.area)}`, 'Every condition is met. Nothing moves until you confirm.')
  }
}
