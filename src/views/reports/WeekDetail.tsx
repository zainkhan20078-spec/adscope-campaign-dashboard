import { createPortal } from 'react-dom'
import { FunnelBars } from '../../components/charts/FunnelBars'
import { Section } from '../../components/View'
import { Button, Figure, Figures, SelectField } from '../../components/ui'
import { fieldLabels, metricDetails, noteLabels, reportsText } from '../../content/reports'
import { formatDate, type IsoDate } from '../../domain/dates'
import type { MarketId } from '../../content/markets/types'
import { formatMoney, formatNumber, formatPercent } from '../../domain/format'
import { stageArea } from '../../domain/market'
import { outsideText } from '../../domain/pacingNotes'
import { overallMetric, pacing, splitByWindow, totals, type MetricId } from '../../domain/metrics'
import { sortReports, type Plan, type WeeklyReport } from '../../domain/plan'
import { funnel } from '../../domain/weekly'
import { formatMetric } from './format'

export const ALL_WEEKS = 'all'

const reportName = (r: WeeklyReport, market: MarketId) =>
  `Week of ${formatDate(r.weekStart, market)}, ${stageArea(market, r.area).name}`

const KEY_METRICS: readonly MetricId[] = [
  'costPerQualifiedLead',
  'roas',
  'linkCtr',
  'landingConversion',
  'frequency',
  'attendanceRate',
]

function FunnelChart({ reports, name, market }: { reports: readonly WeeklyReport[]; name: string; market: MarketId }) {
  return (
    <div>
      <FunnelBars
        caption={`Funnel, ${name}`}
        format={(n) => formatNumber(n, market)}
        rows={funnel(reports).map((step) => ({
          label: fieldLabels[step.field],
          count: step.count,
          rate: step.rate === null ? null : formatPercent(step.rate, market),
        }))}
      />
      <p className="mt-2 text-small text-muted">{reportsText.funnelNote}</p>
    </div>
  )
}

function Notes({ reports, market }: { reports: readonly WeeklyReport[]; market: MarketId }) {
  const written = reports.filter((r) => Object.values(r.notes).some((n) => n.trim()))
  if (!written.length) return <p className="text-muted">{reportsText.noNotes}</p>
  return (
    <div className="flex flex-col gap-5">
      {[...written].reverse().map((r) => (
        <div key={r.id}>
          {reports.length > 1 && <h3 className="mb-1 font-semibold">{reportName(r, market)}</h3>}
          <dl className="measure space-y-2">
            {(Object.keys(noteLabels) as (keyof typeof noteLabels)[]).map(
              (key) =>
                r.notes[key].trim() && (
                  <div key={key}>
                    <dt className="text-small font-semibold text-muted">{noteLabels[key]}</dt>
                    <dd className="wrap-break-word whitespace-pre-line">{r.notes[key]}</dd>
                  </div>
                ),
            )}
          </dl>
        </div>
      ))}
    </div>
  )
}

interface PrintProps {
  plan: Plan
  reports: readonly WeeklyReport[]
  notes: readonly WeeklyReport[]
  name: string
  /** Said when the figures leave records out. */
  outside: string | null
}

/** On paper only: the chosen week, or all of them, without the rest of the app. */
function PrintReport({ plan, reports, notes, name, outside }: PrintProps) {
  const sum = totals(reports)
  const { market } = plan
  return createPortal(
    <div className="print-report hidden p-2 print:block">
      <style>{'@media print { body > :not(.print-report) { display: none !important } @page { margin: 16mm } }'}</style>
      <h1 className="text-title font-semibold">{plan.business.name.trim() || 'Weekly report'}</h1>
      <p className="text-section">
        {name}
        {notes.length === 1 && (notes[0]!.complete ? ', complete' : ', incomplete')}
      </p>
      {plan.isExample && <p className="font-semibold">{reportsText.exampleNotice}</p>}
      {outside && <p>{outside}</p>}
      <Figures className="mt-4 !grid-cols-4">
        <Figure label="Spend" value={formatMoney(sum.spend, market)} />
        <Figure label="Qualified leads" value={formatNumber(sum.qualifiedLeads, market)} />
        <Figure label="Sales" value={formatNumber(sum.sales, market)} />
        <Figure label="Attributed revenue" value={formatMoney(sum.revenue, market)} />
        {KEY_METRICS.map((id) => (
          <Figure key={id} label={metricDetails[id].label} value={formatMetric(id, overallMetric(reports, id), market)} />
        ))}
      </Figures>
      <div className="mt-6 break-inside-avoid">
        <FunnelChart reports={reports} name={name} market={market} />
      </div>
      <div className="mt-6">
        <Notes reports={notes} market={market} />
      </div>
      <p className="mt-6 border-t border-line pt-2 text-small">{reportsText.attributionGuidance}</p>
    </div>,
    document.body,
  )
}

export function WeekDetail({ plan, today, selected, onSelect }: { plan: Plan; today: IsoDate; selected: string; onSelect: (id: string) => void }) {
  const sorted = sortReports(plan.reports)
  const { inside, outside } = splitByWindow(plan, today)
  const one = sorted.find((r) => r.id === selected)
  // Figures for "all" cover the same 28 days as the headline; the notes of every week stay readable.
  const chosen = one ? [one] : sortReports(inside)
  const notes = one ? [one] : sorted
  const all = outside.length ? 'All weeks in the 28 days' : 'All recorded weeks'
  const { market } = plan
  const isOutside = (r: WeeklyReport) => outside.some((o) => o.id === r.id)
  const label = (r: WeeklyReport) =>
    isOutside(r) ? `${reportName(r, market)} (${reportsText.outsideLabel.toLowerCase()})` : reportName(r, market)
  const name = one ? label(one) : all

  return (
    <Section title="Funnel and notes">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <SelectField
          label="Report on"
          value={one ? one.id : ALL_WEEKS}
          onChange={onSelect}
          options={[
            ...[...sorted].reverse().map((r) => ({ value: r.id, label: label(r) })),
            { value: ALL_WEEKS, label: all },
          ]}
          className="w-full max-w-80"
        />
        <Button onClick={() => window.print()}>Print report</Button>
      </div>
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[3fr_2fr]">
        <FunnelChart reports={chosen} name={name} market={market} />
        <div>
          <Notes reports={notes} market={market} />
          <p className="mt-4 text-small text-muted">{reportsText.summaryGuidance}</p>
        </div>
      </div>
      <PrintReport
        plan={plan}
        reports={chosen}
        notes={notes}
        name={name}
        outside={one ? null : outsideText(pacing(plan, today), market)}
      />
    </Section>
  )
}
