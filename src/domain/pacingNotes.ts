import type { MarketId } from '../content/markets/types.ts'
import { formatMoney } from './format.ts'
import type { Pacing } from './metrics.ts'

const weeks = (numbers: readonly number[]) => `${numbers.length === 1 ? 'Week' : 'Weeks'} ${numbers.join(', ')}`

/** The one wording, on every screen, for records that headline figures leave out. */
export const outsideText = ({ outsideRecords, outsideSpend }: Pick<Pacing, 'outsideRecords' | 'outsideSpend'>, market: MarketId) =>
  outsideRecords === 0
    ? null
    : `Outside the 28 days: ${outsideRecords} weekly ${outsideRecords === 1 ? 'record' : 'records'} with ${formatMoney(outsideSpend, market)} of spend. Not counted in these figures.`

/** What in the recorded spend needs a second look. */
export function pacingNotes(data: Pacing, market: MarketId): string[] {
  const { overCeiling, overCeilingInAll, totalSpend, weeksOverDailyCap, blankSpendWeeks, missingWeeks } = data
  return [
    overCeiling && 'Recorded spend is over the ceiling. Pause and get approval before spending more.',
    overCeilingInAll &&
      `Counting records outside the 28 days, ${formatMoney(totalSpend, market)} is recorded, which is over the ceiling.`,
    weeksOverDailyCap.length > 0 &&
      `${weeks(weeksOverDailyCap)} spent more than seven days at the daily cap.`,
    blankSpendWeeks.length > 0 &&
      `${weeks(blankSpendWeeks)}: a record has no spend figure, so the total may be higher.`,
    missingWeeks.length > 0 && `${weeks(missingWeeks)} finished with no spend recorded.`,
    outsideText(data, market),
  ].filter((note) => typeof note === 'string')
}
