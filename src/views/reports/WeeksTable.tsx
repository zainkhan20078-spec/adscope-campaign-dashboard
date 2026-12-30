import { useState, useSyncExternalStore } from 'react'
import { Section } from '../../components/View'
import { Disclosure, IconButton, SegmentedControl, Status, TBody, Table, Td, Th, THead, Tr, TrashIcon } from '../../components/ui'
import { metricDetails, reportsText } from '../../content/reports'
import { formatDate, isPlausibleDate, type IsoDate } from '../../domain/dates'
import { markets } from '../../content/markets'
import type { MarketId } from '../../content/markets/types'
import { formatNumber } from '../../domain/format'
import { stageArea } from '../../domain/market'
import { metricValue, overallMetric, totals, type MetricId } from '../../domain/metrics'
import { sortReports, type ReportValues, type WeeklyReport } from '../../domain/plan'
import { usePlan } from '../../state/PlanProvider'
import { amount, formatMetric, Value } from './format'

type ViewId = 'results' | 'delivery'

interface Column {
  head: string
  /** Where the column stands in a stacked week: the lowest first. */
  lead?: number
  total: (reports: readonly WeeklyReport[], sum: ReportValues) => string
  cell: (report: WeeklyReport) => string
}

function viewsFor(market: MarketId): Record<ViewId, { columns: Column[]; metrics: MetricId[] }> {
  const number = (value: number | null) => formatNumber(value, market)
  const money = (value: number | null) => amount(value, market)
  const unit = markets[market].currencyLabel
  const figure = (head: string, field: keyof ReportValues, show = number, lead?: number): Column => ({
    head,
    lead,
    total: (_, sum) => show(sum[field]),
    cell: (r) => show(r[field]),
  })
  const ratioColumn = (head: string, id: MetricId, show = (v: number | null) => formatMetric(id, v, market), lead?: number): Column => ({
    head,
    lead,
    total: (reports) => show(overallMetric(reports, id)),
    cell: (r) => show(metricValue(r, id)),
  })
  return {
    results: {
      columns: [
        figure(`Spend (${unit})`, 'spend', money, 0),
        figure('Leads', 'leads'),
        figure('Qualified', 'qualifiedLeads', number, 1),
        ratioColumn(`Cost per qualified (${unit})`, 'costPerQualifiedLead', money, 2),
        figure('Sales', 'sales'),
        figure(`Revenue (${unit})`, 'revenue', money),
        ratioColumn('ROAS', 'roas'),
      ],
      metrics: ['costPerQualifiedLead', 'roas'],
    },
    delivery: {
      columns: [
        ratioColumn('Link CTR', 'linkCtr'),
        ratioColumn('Landing conversion', 'landingConversion'),
        ratioColumn('Frequency', 'frequency'),
        ratioColumn('Attendance', 'attendanceRate'),
        ratioColumn(`Acquisition cost (${unit})`, 'acquisitionCost', money),
      ],
      metrics: ['linkCtr', 'landingConversion', 'frequency', 'attendanceRate', 'acquisitionCost'],
    },
  }
}

/** Below this width a row would hide its cost figure off screen, so each week is stacked instead. */
const narrowScreen = window.matchMedia('(max-width: 39.99rem)')

const useNarrow = () =>
  useSyncExternalStore(
    (changed) => {
      narrowScreen.addEventListener('change', changed)
      return () => narrowScreen.removeEventListener('change', changed)
    },
    () => narrowScreen.matches,
  )

const leadingFirst = (columns: readonly Column[]) => [...columns].sort((a, b) => (a.lead ?? 9) - (b.lead ?? 9))

function RecordFigures({ columns, value }: { columns: readonly Column[]; value: (column: Column) => string }) {
  return (
    <dl className="grid grid-cols-3 gap-x-3 gap-y-2">
      {leadingFirst(columns).map((c) => (
        <div key={c.head} className="flex flex-col justify-between">
          <dt className="text-small text-muted">{c.head}</dt>
          <dd className="font-semibold tabular-nums">
            <Value text={value(c)} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

interface Props {
  reports: readonly WeeklyReport[]
  split: { inside: readonly WeeklyReport[]; outside: readonly WeeklyReport[] }
  today: IsoDate
  onEdit: (report: WeeklyReport) => void
  onDelete: (report: WeeklyReport) => void
}

export function WeeksTable({ reports, split, today, onEdit, onDelete }: Props) {
  const [view, setView] = useState<ViewId>('results')
  const { market } = usePlan().plan
  const { columns, metrics } = viewsFor(market)[view]
  const sorted = sortReports(reports)
  const { inside, outside } = split
  const sum = totals(inside)
  const totalLabel = outside.length ? reportsText.insideLabel : 'All weeks'
  const narrow = useNarrow()
  const caption = `Weekly records, ${view === 'results' ? 'results' : 'delivery and site'}`
  const nameOf = (r: WeeklyReport) => `week of ${formatDate(r.weekStart, market)}, ${stageArea(market, r.area).name}`
  const editButton = (r: WeeklyReport) => (
    <button
      type="button"
      data-week={r.id}
      onClick={() => onEdit(r)}
      aria-haspopup="dialog"
      aria-label={`Edit ${nameOf(r)}`}
      className="-my-1.5 min-h-control rounded-control font-semibold underline underline-offset-3"
    >
      {formatDate(r.weekStart, market)}
    </button>
  )
  const state = (r: WeeklyReport) => (
    <>
      <Status tone={r.complete ? 'good' : 'neutral'}>{r.complete ? 'Complete' : 'Incomplete'}</Status>
      {!isPlausibleDate(r.weekStart, today) ? (
        <Status tone="warn" className="block">
          Check the year
        </Status>
      ) : (
        outside.some((o) => o.id === r.id) && <span className="block text-small text-muted">{reportsText.outsideLabel}</span>
      )}
    </>
  )
  const deleteButton = (r: WeeklyReport) => (
    <IconButton label={`Delete ${nameOf(r)}`} icon={<TrashIcon />} onClick={() => onDelete(r)} />
  )

  return (
    <Section
      title="Weeks"
      actions={
        <SegmentedControl
          label={<span className="sr-only">Figures shown</span>}
          value={view}
          onChange={setView}
          options={[
            { value: 'results', label: 'Results' },
            { value: 'delivery', label: 'Delivery and site' },
          ]}
        />
      }
    >
      {narrow ? (
        <ul aria-label={caption} className="divide-y divide-line rounded-panel border border-line">
          {sorted.map((r) => (
            <li key={r.id} className="p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p>
                  Week of {editButton(r)}, {stageArea(market, r.area).name}
                </p>
                {deleteButton(r)}
              </div>
              <div className="mb-2">{state(r)}</div>
              <RecordFigures columns={columns} value={(c) => c.cell(r)} />
            </li>
          ))}
          <li className="rounded-b-panel bg-chrome p-3">
            <p className="mb-2 font-semibold">{totalLabel}</p>
            <RecordFigures columns={columns} value={(c) => c.total(inside, sum)} />
          </li>
        </ul>
      ) : (
        <Table caption={caption} className="min-w-200 [&_tbody_td]:align-middle [&_tbody_th]:align-middle">
          <THead>
            <Tr>
              <Th className="sticky left-0 bg-chrome whitespace-nowrap">Week of</Th>
              <Th>Area</Th>
              {columns.map((c) => (
                <Th key={c.head} numeric>
                  {c.head}
                </Th>
              ))}
              <Th>State</Th>
              <Th>
                <span className="sr-only">Delete</span>
              </Th>
            </Tr>
          </THead>
          <TBody>
            {sorted.map((r) => (
              <Tr key={r.id}>
                <Th scope="row" className="sticky left-0 bg-page whitespace-nowrap">
                  {editButton(r)}
                </Th>
                <Td className="whitespace-nowrap">{stageArea(market, r.area).name}</Td>
                {columns.map((c) => (
                  <Td key={c.head} numeric>
                    <Value text={c.cell(r)} />
                  </Td>
                ))}
                <Td className="whitespace-nowrap">{state(r)}</Td>
                <Td className="py-0.5 text-right">{deleteButton(r)}</Td>
              </Tr>
            ))}
          </TBody>
          <tfoot className="bg-chrome font-semibold">
            <Tr className="border-t">
              <Th scope="row" className="sticky left-0 bg-chrome whitespace-nowrap">
                {totalLabel}
              </Th>
              <Td />
              {columns.map((c) => (
                <Td key={c.head} numeric>
                  <Value text={c.total(inside, sum)} />
                </Td>
              ))}
              <Td colSpan={2} />
            </Tr>
          </tfoot>
        </Table>
      )}
      <p className="mt-2 text-small text-muted">
        {reportsText.totalsNote} {reportsText.dashNote}
      </p>
      <Disclosure summary="How these are calculated" className="text-small">
        <dl>
          {metrics.map((id) => (
            <div key={id}>
              <dt className="inline font-semibold text-ink">{metricDetails[id].label}: </dt>
              <dd className="inline">
                {metricDetails[id].formula}. {metricDetails[id].note}
              </dd>
            </div>
          ))}
        </dl>
        <p>{reportsText.breakdownGuidance}</p>
      </Disclosure>
    </Section>
  )
}
