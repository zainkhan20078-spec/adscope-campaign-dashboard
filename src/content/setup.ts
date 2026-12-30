import { formatDate } from '../domain/dates.ts'
import type { LaunchMove } from '../domain/launch.ts'
import { stageArea } from '../domain/market.ts'
import type { ChecklistId, WeeklyReport } from '../domain/plan.ts'
import type { MarketId } from './markets/types.ts'

export const setup = {
  description: 'Who the ads are for, and what must be in place before launch.',
  businessTitle: 'Business and launch',
  legalTitle: 'Check before you advertise here',
  legalChecked: 'Checked',
  citiesTitle: 'Start cities',
  citiesGuidance: 'Ads start in every chosen city at once, and their results are recorded together as one group.',
  citiesLink: 'Choose start cities',
  selectAll: 'Select all',
  clear: 'Clear',
  citiesCount: (chosen: number, all: number) => `${chosen} of ${all} cities chosen`,
  citiesNeeded: 'Choose at least one city. The saved choice stays until you do.',
  citiesPending: 'Not applied yet. Weeks are already recorded, so apply the change when you have finished choosing.',
  citiesApply: 'Apply city change',
  citiesDiscard: 'Keep saved cities',
  citiesConfirmTitle: 'Change the start cities?',
  citiesConfirm: 'Change cities',
  citiesConfirmLines: (weeks: number, added: readonly string[], removed: readonly string[]): string[] =>
    [
      `${weeks} weekly ${weeks === 1 ? 'record is' : 'records are'} already saved.`,
      'Results are recorded for the chosen cities as one group, not city by city. Weeks before and after this change will cover different places, so compare them with care.',
      added.length > 0 && `Adding: ${added.join(', ')}.`,
      removed.length > 0 && `Removing: ${removed.join(', ')}.`,
      'No record is deleted. Only weeks from this one onwards will count for widening, because earlier ones covered different places.',
    ].filter((line) => typeof line === 'string'),
  businessGuidance:
    'Confirm the actual business, offer, website, service capacity, customer, fees and qualification criteria before any creative is made.',
  fields: {
    name: 'Business name',
    serviceArea: 'Service area',
    offer: 'Offer',
    qualifiedLead: 'What counts as a qualified lead',
    launchDate: 'Launch date',
  },
  leadGuidance: 'Agree this before launch. Every cost figure depends on it.',
  launchGuidance: 'Plan weeks start on Monday, so any other day moves to the Monday of its week.',
  prerequisitesTitle: 'Launch checklist',
  checklistNote:
    'Marking an item done is your own record. It is not an approval from Meta or anyone else, or evidence that the work was done.',
  accessGuidance: 'Give each person the least access that does their job, with two-factor sign-in. Never share passwords.',
  filterLabel: 'Show',
  filters: { all: 'All', outstanding: 'Outstanding' },
  columns: { item: 'Prerequisite', owner: 'Owner', due: 'Due date', status: 'Status' },
  states: { done: 'Done', overdue: 'Overdue', open: 'To do' },
  allDone: 'Nothing outstanding. All eight are marked done.',
  supplyTitle: 'What to supply',
  supply: [
    'Website or booking page address, brand assets and an accurate business description',
    'Results from the last 30 to 90 days, if there are any',
    'Approved budget, reporting day and how quickly approvals come back',
    'Who answers leads, and who to tell when something goes wrong',
  ],
  activation: 'Treat the plan as a draft until the offer, access, tracking, creative and spending limits are approved.',
  safeguards:
    'Catchment does not connect to Meta, a lead register or tracking, and publishes, schedules and funds nothing. Monitoring, scheduled publishing and spend changes need a person with permission or properly configured automation with safeguards.',
} as const

export const checklistItems: Record<ChecklistId, { title: string; detail: string }> = {
  offer: {
    title: 'Offer, customer and sales process confirmed',
    detail: 'Business name, target customer, service capacity, fees, qualification criteria and sales process signed off.',
  },
  budget: {
    title: 'Budget and authority agreed',
    detail: 'Monthly media ceiling, management and production costs, cost per qualified lead, acquisition ceiling, daily cap and who may change them, in writing.',
  },
  access: {
    title: 'Role-based Meta access granted',
    detail: 'Business portfolio, Page, Instagram, ad account and the relevant dataset.',
  },
  audit: {
    title: 'Account and policy audit complete',
    detail: 'Prior results, account health, billing, assets and any special ad category restrictions checked.',
  },
  booking: {
    title: 'Booking page and consent verified',
    detail: 'Booking page on mobile, privacy notice, tracking consent and consistent UTM tags checked.',
  },
  tracking: {
    title: 'Tracking events tested',
    detail: 'Pixel and Conversions API as appropriate, deduplicated, with lead and booking events tested without bypassing consent.',
  },
  crm: {
    title: 'Lead register ready',
    detail: 'Records source, qualification, booked and attended calls, sale, revenue and refunds.',
  },
  approval: {
    title: 'Creative and delivery approved',
    detail: 'Copy, visuals, destination addresses, targeting and spending limits approved before launch.',
  },
}

const weeksOf = (reports: readonly WeeklyReport[], m: MarketId) =>
  reports.map((r) => `${formatDate(r.weekStart, m)} (${stageArea(m, r.area).name})`).join(', ')

export const launchMoveText = {
  title: (to: string | null, m: MarketId) => (to ? `Move the launch to ${formatDate(to, m, 'long')}?` : 'Remove the launch date?'),
  confirm: (to: string | null) => (to ? 'Move launch date' : 'Remove launch date'),
  lines: (m: LaunchMove, market: MarketId): string[] => {
    const records = (n: number) => `${n} weekly ${n === 1 ? 'record' : 'records'}`
    return [
      m.leaving.length > 0 &&
        `${records(m.leaving.length)} will fall outside the 28 days and leave the headline figures: ${weeksOf(m.leaving, market)}.`,
      m.joining.length > 0 && `${records(m.joining.length)} will come inside the 28 days: ${weeksOf(m.joining, market)}.`,
      m.beforeLaunch > 0 &&
        `${records(m.beforeLaunch)} will be dated before launch and stop counting for widening.`,
      m.published > 0 &&
        (m.firstPost
          ? `All post dates move to ${formatDate(m.firstPost, market)} to ${formatDate(m.lastPost!, market)}. ${m.published} marked published stay marked published${m.publishedAhead ? `, ${m.publishedAhead} of them with a date still to come` : ''}.`
          : `Posts lose their dates. ${m.published} marked published stay marked published.`),
      'No record or post is deleted.',
    ].filter((line) => typeof line === 'string')
  },
}
