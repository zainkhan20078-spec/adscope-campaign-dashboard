import { formatDate } from '../../domain/dates'
import type { MarketId } from '../../content/markets/types'
import { formatMoney } from '../../domain/format'
import { PLAN_DAYS, type Pacing } from '../../domain/metrics'
import { WEEK_NUMBERS } from '../../domain/plan'
import { TBody, Table, Td, Th, THead, Tr } from '../ui/Table'
import { AsTable, LegendKey, ticks, useMarks, useWidth } from './shared'

const HEIGHT = 232
const TOP = 12
const BOTTOM = 26
const RIGHT = 8
const TITLE = 'Cumulative spend over 28 days'

/** Recorded spend against the ceiling and an even daily share of it. */
export function PacingChart({ pacing, market }: { pacing: Pacing; market: MarketId }) {
  const money = (value: number | null) => formatMoney(value, market)
  const [box, width] = useWidth()
  const { ceiling, points, elapsedDays, status } = pacing
  const marks = useMarks(points.length)
  const nothing = ceiling === null && points.length === 0

  const axis = ticks(Math.max(ceiling ?? 0, points.at(-1)?.cumulative ?? 0))
  const max = axis.at(-1)!
  const left = Math.max(...axis.map((t) => money(t).length)) * 7 + 10
  const x = (day: number) => left + (Math.max(0, width - left - RIGHT) * day) / PLAN_DAYS
  const y = (value: number) => TOP + (HEIGHT - TOP - BOTTOM) * (1 - value / max)

  // A week still in progress is drawn at the day reached, not at its end.
  const dayOf = (p: (typeof points)[number]) =>
    status === 'running' ? Math.min(p.day, Math.max(elapsedDays, p.day - 6)) : p.day
  const line = points.reduce((path, p) => `${path}L${x(dayOf(p))} ${y(p.cumulative)}`, `M${x(0)} ${y(0)}`)
  const active = marks.active === null ? null : points[marks.active]
  const say = (p: (typeof points)[number]) =>
    `Week ${p.week}: ${money(p.spend)} spent, ${money(p.cumulative)} so far` +
    (ceiling === null ? '' : ` of ${money(ceiling)}`)

  return (
    <figure ref={box} className="min-w-0">
      <figcaption className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-semibold">{TITLE}</span>
        {!nothing && (
          <span className="flex flex-wrap gap-x-4 text-small text-muted">
            <LegendKey kind="line">Recorded spend</LegendKey>
            {ceiling !== null && (
              <>
                <LegendKey kind="pace">Even pace</LegendKey>
                <LegendKey kind="limit">Ceiling {money(ceiling)}</LegendKey>
              </>
            )}
          </span>
        )}
      </figcaption>
      {nothing ? (
        <p className="border-y border-line py-6 text-muted">Set a spend ceiling or record a week to see pacing.</p>
      ) : (
        <>
          <p className="min-h-[1.45em] text-small tabular-nums" aria-hidden="true">
            {active ? (
              say(active)
            ) : (
              <span className="text-muted">
                {points.length === 0
                  ? 'No spend recorded yet.'
                  : ceiling === null
                    ? 'No ceiling set.'
                    : 'Point at a week, or tab to it, for its figures.'}
              </span>
            )}
          </p>
          <svg width={width} height={HEIGHT} role="group" aria-label={TITLE} className="block text-small tabular-nums">
            {width > 0 && (
              <>
                {axis.map((tick) => (
                  <g key={tick}>
                    <path d={`M${left} ${y(tick)}H${width - RIGHT}`} className={tick === 0 ? 'stroke-control' : 'stroke-line'} />
                    <text x={left - 8} y={y(tick) + 4} textAnchor="end" className="fill-muted">
                      {money(tick)}
                    </text>
                  </g>
                ))}
                {WEEK_NUMBERS.map((week) => (
                  <g key={week}>
                    <path d={`M${x(week * 7)} ${y(0)}v4`} className="stroke-control" />
                    <text x={x(week * 7 - 3.5)} y={HEIGHT - 8} textAnchor="middle" className="fill-muted">
                      Week {week}
                    </text>
                  </g>
                ))}
                {status === 'running' && (
                  <g>
                    <path d={`M${x(elapsedDays)} ${TOP}V${y(0)}`} className="stroke-control" strokeDasharray="2 3" />
                    <text
                      x={x(elapsedDays) + (elapsedDays > 24 ? -5 : 5)}
                      y={y(0) - 6}
                      textAnchor={elapsedDays > 24 ? 'end' : 'start'}
                      className="fill-muted"
                    >
                      Today
                    </text>
                  </g>
                )}
                {ceiling !== null && (
                  <>
                    <path d={`M${x(0)} ${y(0)}L${x(PLAN_DAYS)} ${y(ceiling)}`} className="stroke-control" fill="none" />
                    <path d={`M${left} ${y(ceiling)}H${width - RIGHT}`} className="stroke-ink" strokeWidth="1.5" strokeDasharray="5 4" />
                  </>
                )}
                {points.length > 0 && <path d={line} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-data" />}
                <g>
                  {points.map((p, i) => (
                    <g key={p.week} role="img" aria-label={say(p)} {...marks.props(i)} className="group outline-none">
                      <circle cx={x(dayOf(p))} cy={y(p.cumulative)} r="14" className="fill-transparent group-focus-visible:stroke-accent" strokeWidth="2" />
                      <circle
                        cx={x(dayOf(p))}
                        cy={y(p.cumulative)}
                        r={marks.active === i ? 6 : 4}
                        strokeWidth="2"
                        className="fill-data stroke-page"
                      />
                    </g>
                  ))}
                </g>
              </>
            )}
          </svg>
          {points.length > 0 && (
            <AsTable>
              <Table caption={TITLE}>
                <THead>
                  <Tr>
                    <Th>Week</Th>
                    <Th numeric>Spend</Th>
                    <Th numeric>Spend to date</Th>
                  </Tr>
                </THead>
                <TBody>
                  {WEEK_NUMBERS.map((week) => {
                    const point = points.find((p) => p.week === week)
                    return (
                      <Tr key={week}>
                        <Th scope="row" className="font-normal">
                          {week}
                          {point?.weekStart && `, from ${formatDate(point.weekStart, market)}`}
                        </Th>
                        <Td numeric>{point ? money(point.spend) : 'Not recorded'}</Td>
                        <Td numeric>{money(point?.cumulative ?? null)}</Td>
                      </Tr>
                    )
                  })}
                </TBody>
              </Table>
            </AsTable>
          )}
        </>
      )}
    </figure>
  )
}
