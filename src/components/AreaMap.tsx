import { areaDrawing } from '../content/areaMaps'
import { mapLabel } from '../content/areas'
import { cityNames } from '../domain/market'
import { STAGE_IDS, type Plan, type StageId } from '../domain/plan'
import { cx } from './ui/cx'

interface AreaMapProps {
  plan: Pick<Plan, 'market' | 'startCities'>
  area: StageId
  /** When `area` is only being previewed, the plan's own area: the preview is drawn fainter, its rings dashed. */
  current?: StageId
  className?: string
}

/** A dot map with the areas up to `area` lit, and a ring round each start centre at the first stage. */
export function AreaMap({ plan: { market, startCities }, area, current = area, className = 'w-full max-w-72' }: AreaMapProps) {
  const map = areaDrawing(market, startCities)
  const stage = STAGE_IDS.indexOf(area)
  const own = STAGE_IDS.indexOf(current)
  const reveal = map.reachKm[stage] || 1
  return (
    <svg
      viewBox={`0 0 ${map.width} ${map.height}`}
      role="img"
      aria-label={mapLabel(market, area, cityNames(market, startCities))}
      className={cx('overflow-visible', className)}
    >
      {map.insets.map((frame) => (
        <rect
          key={frame.x}
          x={frame.x}
          y={frame.y}
          width={frame.width}
          height={frame.height}
          rx="4"
          fill="none"
          className="stroke-control"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {map.dots.map(([x, y, dot, km]) => (
        <circle
          key={`${x},${y}`}
          cx={x}
          cy={y}
          r={map.spacing * 0.36}
          className={cx(
            'transition-colors duration-75',
            dot > stage ? 'fill-dot' : dot > own ? 'fill-accent/70' : 'fill-accent',
          )}
          // Lit dots spread outwards from the start, all within a fifth of a second.
          style={{ transitionDelay: dot > stage ? undefined : `${Math.round((Math.min(km, reveal) / reveal) * 120)}ms` }}
        />
      ))}
      {area === 'start' &&
        map.centres.map((centre) => (
          <circle
            key={`${centre.x},${centre.y}`}
            cx={centre.x}
            cy={centre.y}
            r={map.reach[0]! + map.spacing * 0.8}
            fill="none"
            className="stroke-ink"
            strokeWidth="1.25"
            strokeDasharray={stage === own ? undefined : '4 3'}
            vectorEffect="non-scaling-stroke"
          />
        ))}
    </svg>
  )
}
