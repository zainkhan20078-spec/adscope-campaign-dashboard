import type { Diagnostic } from '../domain/gates.ts'
import { formatDate } from '../domain/dates.ts'
import type { MetricId } from '../domain/metrics.ts'
import type { ReportNotes, ReportNumberField } from '../domain/plan.ts'
import { formatMoney } from '../domain/format.ts'
import type { MarketId } from './markets/types.ts'

export const reportsText = {
  description: 'One record per week and area, with the decision it led to.',
  summaryGuidance: 'Aim for three observations, two next actions and one decision needing approval.',
  breakdownGuidance: 'Break down by area, and by creative in your notes, where the numbers are large enough.',
  areaHint: 'Each area has its own record.',
  noProposal: 'No started week is waiting for this area. Choose a week if you need to.',
  outsideLabel: 'Outside the 28 days',
  insideLabel: 'In the 28 days',
  attributionGuidance:
    'Reconcile Meta attribution with your lead register and keep platform-attributed revenue separate from verified revenue. Neither proves the ads caused the sale.',
  revenueGuidance: 'Leave revenue blank until it is known. Never estimate the return.',
  blankGuidance: 'Leave a box blank if you did not record it. Enter 0 only if the figure really was zero.',
  notRecorded: 'Not recorded',
  emptyTitle: 'No weeks recorded',
  emptyBody:
    'Record a week once your ads have run: what you spent, the leads that came in and how many qualified. Costs, returns and charts are worked out from those figures.',
  totalsNote: 'Totals add up the recorded figures. Each ratio divides one total by another, using only weeks that have both.',
  dashNote: '— means not recorded, or not enough recorded to calculate.',
  completeHint: 'Needs spend and qualified leads. Only complete weeks count for widening the area.',
  funnelNote: 'Each rate is the step over the one above, using only weeks that record both.',
  noNotes: 'No notes for this week.',
  exampleNotice: 'Example data. The business and its results are fictional.',
} as const

const unchecked: Record<NonNullable<Diagnostic['missing']>, string> = {
  leads: 'records spend but no qualified leads figure. Enter it, using 0 only if there were none',
  spend: 'records no qualified leads but no spend figure. Enter it',
  date: 'has a date that looks wrong. Correct it',
}

export const uncheckedText = (week: string, missing: NonNullable<Diagnostic['missing']>, m: MarketId) =>
  `The week of ${formatDate(week, m)} ${unchecked[missing]}.`

const since = (d: Diagnostic) => (d.everLed ? 'since the last qualified lead' : 'with no qualified lead recorded')

export const diagnosticText: Record<Diagnostic['state'], (d: Diagnostic, area: string, m: MarketId) => string> = {
  'no-target': () => 'Set a target cost per qualified lead to run the spend check.',
  'no-data': (_, area) => `No week in ${area} records both spend and qualified leads yet, so there is nothing to check.`,
  unknown: (d, area, m) => `Cannot be checked for ${area}. ${uncheckedText(d.week!, d.missing!, m)}`,
  ok: (d, area, m) =>
    `${formatMoney(d.spendSinceQualifiedLead, m)} spent in ${area} ${since(d)}, below the check line of ${formatMoney(d.threshold, m)} (twice the target).`,
  investigate: (d, area, m) =>
    `${formatMoney(d.spendSinceQualifiedLead, m)} spent in ${area} ${since(d)}, at or above ${formatMoney(d.threshold, m)} (twice the target).${
      d.provisional ? ' Provisional: this includes a week that has not finished, and late leads may still arrive.' : ''
    } Check tracking, the offer, the audience and follow-up. This is a prompt to look, not proof that the ads have failed.`,
}

export const unrecordedNote = (weeks: readonly number[]) =>
  `${weeks.length === 1 ? 'Week' : 'Weeks'} ${weeks.join(', ')} finished with no spend recorded, so this covers only what is recorded.`

const conflictNames = (key: string) =>
  ({ weekStart: 'week', area: 'area', complete: 'completion', ...noteLabels, ...fieldLabels })[key]!.toLowerCase()

export const conflictText = {
  replaced: {
    title: 'The plan was replaced',
    body: 'Another tab reset, imported or replaced the plan after you opened this week, so it cannot be saved into it. Cancel to copy anything you need first.',
    discard: 'Discard my entry',
  },
  deleted: {
    title: 'This week was deleted',
    body: 'It was deleted in another tab after you opened it. Saving would bring it back.',
    keep: 'Save it again',
    other: 'Leave it deleted',
  },
  changed: {
    title: 'This week changed in another tab',
    theirs: (keys: readonly string[]) => `Changed there: ${keys.map(conflictNames).join(', ')}.`,
    mine: (keys: readonly string[]) =>
      keys.length ? `Changed here: ${keys.map(conflictNames).join(', ')}.` : 'You have not changed anything here.',
    note: 'Keeping your changes saves only what you changed here over the newer version. Everything else stays as the other tab left it.',
    keep: 'Keep my changes',
    other: 'Use the other version',
  },
} as const

export const deleteText = {
  title: 'Delete this week?',
  confirm: 'Delete week',
  body: (name: string, spend: string, qualified: string) =>
    `${name}: spend ${spend}, qualified leads ${qualified}. You can undo this straight afterwards.`,
} as const

export const fieldLabels: Record<ReportNumberField, string> = {
  spend: 'Spend',
  reach: 'Reach',
  impressions: 'Impressions',
  linkClicks: 'Link clicks',
  landingViews: 'Landing page views',
  leads: 'Leads',
  qualifiedLeads: 'Qualified leads',
  bookedCalls: 'Booked calls',
  attendedCalls: 'Attended calls',
  sales: 'Sales',
  revenue: 'Attributed revenue',
}

export const fieldGroups: readonly { title: string; fields: readonly ReportNumberField[] }[] = [
  { title: 'Delivery', fields: ['spend', 'reach', 'impressions', 'linkClicks'] },
  { title: 'Site and leads', fields: ['landingViews', 'leads', 'qualifiedLeads'] },
  { title: 'Calls', fields: ['bookedCalls', 'attendedCalls'] },
  { title: 'Sales', fields: ['sales', 'revenue'] },
]

export const noteLabels: Record<keyof ReportNotes, string> = {
  observations: 'Observations',
  nextActions: 'Next actions',
  decision: 'Decision needing approval',
}

export const metricDetails: Record<MetricId, { label: string; formula: string; note: string }> = {
  costPerQualifiedLead: { label: 'Cost per qualified lead', formula: 'Spend ÷ qualified leads', note: 'The main early efficiency measure.' },
  acquisitionCost: { label: 'Acquisition cost', formula: 'Spend ÷ attributed new customers', note: 'Compare with the agreed ceiling.' },
  roas: { label: 'Return on ad spend', formula: 'Attributed revenue ÷ spend', note: 'Revenue, not profit.' },
  linkCtr: { label: 'Link click-through rate', formula: 'Link clicks ÷ impressions', note: 'Interest, not proof of demand.' },
  landingConversion: { label: 'Landing page conversion', formula: 'Leads ÷ landing page views', note: 'State the denominator when quoting it.' },
  frequency: { label: 'Frequency', formula: 'Impressions ÷ reach', note: 'How often each person saw an ad. Not brand lift.' },
  attendanceRate: { label: 'Call attendance', formula: 'Attended ÷ booked calls', note: 'A check on the sales process.' },
}
