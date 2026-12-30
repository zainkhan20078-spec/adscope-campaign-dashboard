import { markets } from '../../content/markets'
import type { MarketId } from '../../content/markets/types'
import { fieldLabels, metricDetails, noteLabels, reportsText } from '../../content/reports'
import { formatMoney, formatNumber, formatPercent, formatTimes, MISSING, toInputText } from '../../domain/format'
import { stageArea } from '../../domain/market'
import type { MetricId } from '../../domain/metrics'
import { recordOf, STAGE_IDS } from '../../domain/plan'
import type { CsvLabels } from '../../domain/weekly'

const formats: Record<MetricId, (value: number | null, market: MarketId) => string> = {
  costPerQualifiedLead: formatMoney,
  acquisitionCost: formatMoney,
  roas: formatTimes,
  linkCtr: formatPercent,
  landingConversion: formatPercent,
  frequency: formatNumber,
  attendanceRate: formatPercent,
}

export const formatMetric = (id: MetricId, value: number | null, market: MarketId) => formats[id](value, market)

/** A figure in a column whose header already gives the unit. */
export const amount = (value: number | null, market: MarketId) =>
  value === null ? MISSING : toInputText(value, 'money', market)

/** A dash is read out as "Not recorded". */
export function Value({ text }: { text: string }) {
  return text === MISSING ? (
    <>
      <span aria-hidden="true">{MISSING}</span>
      <span className="sr-only">{reportsText.notRecorded}</span>
    </>
  ) : (
    text
  )
}

export function csvLabels(market: MarketId): CsvLabels {
  const code = markets[market].currency
  return {
    week: 'Week starting',
    area: 'Area',
    complete: 'Complete',
    inWindow: reportsText.insideLabel,
    yes: 'Yes',
    no: 'No',
    currency: 'Currency',
    areas: recordOf(STAGE_IDS, (id) => stageArea(market, id).name),
    fields: { ...fieldLabels, spend: `Spend (${code})`, revenue: `Attributed revenue (${code})` },
    metrics: {
      costPerQualifiedLead: `${metricDetails.costPerQualifiedLead.label} (${code})`,
      acquisitionCost: `${metricDetails.acquisitionCost.label} (${code})`,
      roas: metricDetails.roas.label,
      linkCtr: `${metricDetails.linkCtr.label} (fraction)`,
      landingConversion: `${metricDetails.landingConversion.label} (fraction)`,
      frequency: metricDetails.frequency.label,
      attendanceRate: `${metricDetails.attendanceRate.label} (fraction)`,
    },
    notes: noteLabels,
  }
}
