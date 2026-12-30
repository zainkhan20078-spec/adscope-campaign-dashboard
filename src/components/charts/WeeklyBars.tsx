import { useId } from 'react'
import { MISSING } from '../../domain/format'
import { TBody, Table, Td, Th, THead, Tr } from '../ui/Table'
import { labelBaseline, labelBox, labelsFit } from './labels'
import { AsTable, LegendKey, ticks, useMarks, useWidth } from './shared'

interface Bar {
  /** Short axis label, for example "4 Jan". */
  label: string
  value: number | null
  /** Said and tabulated when there is no value; "Not recorded" by default. */
  missing?: string
  /** Outside the plan's 28 days: drawn paler and said in words. */
  outside?: boolean
}

interface WeeklyBarsProps {
  /** Names the chart and heads its value column, for example "Cost per qualified lead". */
  title: string
  data: readonly Bar[]
  format: (value: number) => string
  target?: { value: number; label: string } | null
}

const HEIGHT = 208
const TOP = 18
const BOTTOM = 26

/** Rounded at the data end, square on the baseline. */
function column(x: number, y: number, width: number, height: number) {
  const r = Math.min(4, width / 2, height)
  return `M${x} ${y + height}V${y + r}q0 ${-r} ${r} ${-r}H${x + width - r}q${r} 0 ${r} ${r}V${y + height}Z`
}

export function WeeklyBars({ title, data, format, target }: WeeklyBarsProps) {
  const [box, width] = useWidth()
  const marks = useMarks(data.length)
  const maskId = useId()
  const empty = data.every((d) => d.value === null)

  const values = data.map((d) => d.value ?? 0)
  const axis = ticks(Math.max(0, ...values, target?.value ?? 0))
  const max = axis.at(-1)!
  const left = empty ? 0 : Math.max(...axis.map((t) => format(t).length)) * 7 + 10
  const plot = Math.max(0, width - left)
  // Few weeks sit together at the left rather than spreading across the page.
  const band = Math.min(96, plot / Math.max(1, data.length))
  const bar = Math.max(2, Math.min(24, band * 0.6))
  const y = (value: number) => TOP + (HEIGHT - TOP - BOTTOM) * (1 - value / max)
  const lineY = target ? y(target.value) : null
  const longest = Math.max(0, ...data.map((d) => d.label.length))
  const every = Math.max(1, Math.ceil((longest * 7 + 10) / Math.max(1, band)))
  const anyOutside = data.some((d) => d.outside)
  const name = (d: Bar) => (d.outside ? `${d.label}, outside the 28 days` : d.label)
  const active = marks.active === null ? null : data[marks.active]
  const text = (d: Bar) => (d.value === null ? MISSING : format(d.value))
  const places = data.map((d, i) => ({
    x: left + band * i + band / 2,
    y: labelBaseline(y(d.value ?? 0), lineY),
    text: text(d),
  }))
  const labelled = labelsFit(places.map((place) => place.text), band)
  const say = (d: Bar) => `Week of ${name(d)}: ${d.value === null ? (d.missing ?? 'Not recorded').toLowerCase() : format(d.value)}`

  return (
    <figure ref={box} className="min-w-0">
      <figcaption className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-semibold">{title}</span>
        <span className="flex flex-wrap gap-x-4 text-small text-muted">
          {target && !empty && <LegendKey kind="limit">{target.label}</LegendKey>}
          {anyOutside && !empty && (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-3 rounded-mark bg-data-soft" />
              Outside the 28 days
            </span>
          )}
        </span>
      </figcaption>
      {empty ? (
        <p className="border-y border-line py-6 text-muted">Nothing to chart yet.</p>
      ) : (
        <>
          <p className="min-h-[1.45em] text-small tabular-nums" aria-hidden="true">
            {active ? say(active) : <span className="text-muted">Point at a bar, or tab to it, for its value.</span>}
          </p>
          <svg width={width} height={HEIGHT} role="group" aria-label={`${title}, ${data.length} weeks`} className="block text-small tabular-nums">
            {/* Gridlines and the target line stop short of each value label, so none is struck through. */}
            {labelled && width > 0 && (
              <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={HEIGHT}>
                <rect width={width} height={HEIGHT} fill="white" />
                {places.map((place, i) => (
                  <rect key={i} {...labelBox(place.x, place.y, place.text)} fill="black" />
                ))}
              </mask>
            )}
            {width > 0 &&
              axis.map((tick) => (
                <g key={tick}>
                  <path
                    d={`M${left} ${y(tick)}H${width}`}
                    mask={labelled ? `url(#${maskId})` : undefined}
                    className={tick === 0 ? 'stroke-control' : 'stroke-line'}
                  />
                  <text x={left - 8} y={y(tick) + 4} textAnchor="end" className="fill-muted">
                    {format(tick)}
                  </text>
                </g>
              ))}
            {width > 0 && (
              <g>
                {data.map((d, i) => {
                  const x = left + band * i + (band - bar) / 2
                  const top = d.value === null ? y(0) : Math.min(y(d.value), y(0) - (d.value > 0 ? 2 : 0))
                  return (
                    <g key={i} role="img" aria-label={say(d)} {...marks.props(i)} className="group outline-none">
                      <rect
                        x={left + band * i}
                        y={1}
                        width={band}
                        height={HEIGHT - BOTTOM - 1}
                        rx="2"
                        className="fill-transparent group-hover:fill-ink/5 group-focus-visible:fill-accent-soft group-focus-visible:stroke-accent"
                      />
                      {d.value !== null && <path d={column(x, top, bar, y(0) - top)} className={d.outside ? 'fill-data-soft' : 'fill-data'} />}
                      {(data.length - 1 - i) % every === 0 && (
                        <text x={Math.max(left + longest * 3.5, Math.min(x + bar / 2, width - longest * 3.5))} y={HEIGHT - 8} textAnchor="middle" className="fill-muted">
                          {d.label}
                        </text>
                      )}
                    </g>
                  )
                })}
              </g>
            )}
            {target && width > 0 && (
              <path d={`M${left} ${y(target.value)}H${width}`} mask={labelled ? `url(#${maskId})` : undefined} className="pointer-events-none stroke-ink" strokeWidth="1.5" strokeDasharray="5 4" />
            )}
            {labelled && width > 0 && (
              <g aria-hidden="true" className="pointer-events-none">
                {places.map((place, i) => (
                  <text
                    key={i}
                    x={place.x}
                    y={place.y}
                    textAnchor="middle"
                    className={data[i]!.value === null ? 'fill-muted' : 'fill-ink font-semibold'}
                  >
                    {place.text}
                  </text>
                ))}
              </g>
            )}
          </svg>
          <AsTable>
            <Table caption={title}>
              <THead>
                <Tr>
                  <Th>Week of</Th>
                  <Th numeric>{title}</Th>
                </Tr>
              </THead>
              <TBody>
                {data.map((d, i) => (
                  <Tr key={i}>
                    <Th scope="row" className="font-normal">
                      {name(d)}
                    </Th>
                    <Td numeric>{d.value === null ? (d.missing ?? 'Not recorded') : format(d.value)}</Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </AsTable>
        </>
      )}
    </figure>
  )
}
