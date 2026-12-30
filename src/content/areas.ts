import type { MarketId } from './markets/types.ts'
import { formatDate, type IsoDate } from '../domain/dates.ts'
import { formatMoney } from '../domain/format.ts'
import type { Condition } from '../domain/gates.ts'
import { cityOptions, countryInSentence, stageArea } from '../domain/market.ts'
import { STAGE_IDS, type StageId } from '../domain/plan.ts'

const within = (market: MarketId, area: StageId) => stageArea(market, area).inSentence

export const areaName = (market: MarketId, area: StageId) => stageArea(market, area).name

export const areasText = {
  description: (m: MarketId) => `Start in ${within(m, 'start')}. Widen only when the condition agreed beforehand is met.`,
  emptyHint: 'Nothing is recorded yet, so no condition can be judged. Start with Setup and your limits.',
  mapControl: 'Show on map',
  previewNote: (m: MarketId, shown: StageId, current: StageId) =>
    shown === current
      ? `Showing the current area, ${within(m, current)}.`
      : `Preview of ${within(m, shown)}. Your plan stays in ${within(m, current)}.`,
  locationNote: 'Location targeting is an estimate. Check the controls, and where your leads actually are, before widening.',
  listTitle: 'The three areas',
  status: { current: 'Current', reached: 'Reached', later: 'Not yet' },
  conditionsTitle: (m: MarketId, area: StageId) => {
    const next = STAGE_IDS[STAGE_IDS.indexOf(area) + 1]
    return next ? `Before widening to ${within(m, next)}` : 'To stay viable'
  },
  decisionTitle: (m: MarketId, area: StageId) => `Your ads are planned for ${within(m, area)}`,
  ready: (m: MarketId, next: StageId) => `Every condition for widening to ${within(m, next)} is met.`,
  notReady: (m: MarketId, next: StageId) => `Not ready to widen to ${within(m, next)}. Still missing:`,
  viable: 'This is the widest area, and both viability conditions hold.',
  notViable: 'This is the widest area. To show it is still viable, you need:',
  advanceButton: (m: MarketId, next: StageId) => `Widen to ${within(m, next)}`,
  advanceNote: 'Meeting the conditions does not move the campaign. You choose when to widen.',
  earlyNote:
    'Moving early is not offered: widening before the conditions are met puts more money behind something you cannot yet judge.',
  returnButton: (m: MarketId, previous: StageId) => `Return to ${within(m, previous)}`,
  returnNote: 'If results weaken, return to the last viable allocation and check creative, offer, tracking and follow-up.',
  advanceTitle: (m: MarketId, next: StageId) => `Widen to ${within(m, next)}?`,
  advanceEffect:
    'This changes your plan only. Agree any higher total spend first, then make the change in Meta Ads Manager.',
  returnTitle: (m: MarketId, previous: StageId) => `Return to ${within(m, previous)}?`,
  returnEffect:
    'This changes your plan only, so change targeting and budgets in Meta Ads Manager. Weekly records and confirmations are kept, but only weeks from this one onwards count for widening again.',
  returned: (m: MarketId, previous: StageId) => `Returned to ${within(m, previous)}`,
  leaving: (m: MarketId, area: StageId) => `You are leaving ${within(m, area)}.`,
  spendLine: (m: MarketId, spend: number | null, ceiling: number | null) =>
    spend === null
      ? 'No spend is recorded in the plan.'
      : ceiling === null
        ? `Spend recorded so far: ${formatMoney(spend, m)}. No ceiling is set.`
        : `Spend recorded so far: ${formatMoney(spend, m)} of the ${formatMoney(ceiling, m)} ceiling.`,
  notesTitle: 'Campaign notes',
  notes: [
    { title: 'One objective', body: 'Choose one objective that matches the real lead or booking flow.' },
    { title: 'Customer lists', body: 'Do not upload a customer list without a legal basis. Exclude existing clients where supported.' },
    {
      title: 'Automation',
      body: 'Check Advantage+ placement previews and controls. Keep areas comparable and stay inside the agreed spend.',
    },
    {
      title: 'Audience and retargeting',
      body: 'Compare broad local targeting with one hypothesis only when spend supports it. Interests and job titles do not reliably identify business owners. Retarget only with a usable audience size and consent.',
    },
  ],
} as const

/** "its home province" for one city; "their home state" for several in the same one. */
function homeAreas(market: MarketId, names: readonly string[]) {
  const regions = new Set(cityOptions(market).filter((c) => names.includes(c.name)).map((c) => c.region))
  const kind = market === 'ca' ? 'province' : 'state'
  return `${names.length === 1 ? 'its' : 'their'} home ${kind}${regions.size === 1 ? '' : 's'}`
}

/** The map in words, for readers who cannot see it. */
export function mapLabel(market: MarketId, area: StageId, cities: readonly string[]) {
  const where = `Dot map of ${countryInSentence(market)}`
  const chosen = cities.length > 3 ? `your ${cities.length} start cities` : cities.join(', ').replace(/, ([^,]*)$/, ' and $1')
  if (area === 'country') return `${where} with the whole country highlighted.`
  const first = cities.length ? chosen : stageArea(market, 'start').inSentence
  if (area === 'start') return `${where} with ${first} highlighted and ringed.`
  const second = cities.length ? homeAreas(market, cities) : stageArea(market, 'region').inSentence
  return `${where} with ${first} and ${second} highlighted.`
}

/** Which outlines on each map are approximate, and which parts are not to scale. */
export const mapNotes: Record<MarketId, string> = {
  uk: 'Region outlines on this map are approximate.',
  es: 'Region outlines on this map are approximate. The Canary Islands are drawn in a frame, at the same scale but out of place.',
  us: 'Alaska and Hawaii are drawn in frames and are not to scale.',
  ca: 'Provincial and territorial borders on this map are approximate.',
}

/** What is still missing, phrased to follow "you need". */
export function missingText(m: MarketId, condition: Condition, area: StageId, since: IsoDate | null): string {
  switch (condition.id) {
    case 'tracking':
      return 'your confirmation that tracking is reliable'
    case 'cost':
      return `two complete weeks in a row in ${within(m, area)}${since ? `, from ${formatDate(since, m)} onwards,` : ''} within the target cost per qualified lead`
    case 'capacity':
      return 'your confirmation that sales capacity can take more leads'
    case 'economics':
      return 'your confirmation that regional economics remain viable'
    case 'sales':
      return 'at least one week with sales and revenue recorded'
    case 'acquisition':
      return 'acquisition cost within the maximum'
    case 'spend-limit':
      return `spend within the ceiling: ${condition.detail}`
    case 'spend-check':
      return `a clear spend check: ${condition.detail}`
  }
}

export const confirmations = {
  start: {
    field: 'trackingConfirmed',
    label: 'I confirm tracking is reliable',
    hint: 'You have tested lead and booking events: they arrive once each and respect consent.',
  },
  region: {
    field: 'capacityConfirmed',
    label: 'I confirm sales capacity can take more leads',
    hint: 'Whoever answers leads can follow up more of them, as quickly as they do now.',
  },
  country: {
    field: 'economicsConfirmed',
    label: 'I confirm regional economics remain viable',
    hint: 'Acquisition cost still works after delivery costs, margins and refunds, and sales and revenue are recorded well enough to judge.',
  },
} as const

export const areaPoints: Record<StageId, (market: MarketId) => readonly string[]> = {
  start: (m) => [`Keep the results for ${within(m, 'start')} apart from those of later areas`, 'Use location-specific creative', 'Keep the eligible audience broad at first'],
  region: (m) => ['Run it as a separate geographic test', `Keep the results for ${within(m, 'start')} visible`],
  country: () => ['Give expansion its own budget', 'Avoid overlapping areas'],
}
