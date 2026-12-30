import type { CSSProperties } from 'react'
import { stageText, type StageId } from '../content/stages'
import { ukDots, ukMap } from '../content/ukMap'

const stageIndex: Record<StageId, number> = { london: 0, southEast: 1, uk: 2 }

const { width, height, spacing, london, reach, reachKm } = ukMap
const radius = spacing * 0.3

// One scope ring just outside each stage's reach, plus two to carry the rings off the frame.
const rings = [reach[0] + spacing, reach[1] + spacing, 290, 500, reach[2] + spacing]
const stageRing = [rings[0], rings[1], rings[4]]
const tickLength = 16

interface UkMapProps {
  stage: StageId
  className?: string
}

export function UkMap({ stage, className }: UkMapProps) {
  const active = stageIndex[stage]
  // Spread each stage's reveal over about 500ms including the 160ms fade.
  const msPerKm = `${(340 / reachKm[active]).toFixed(3)}ms`

  const viewBox = `0 0 ${width} ${height}`

  // Two aligned layers, so the rings can fade out without dimming any dot.
  return (
    <>
      <div aria-hidden="true" className="map-rings-fade absolute inset-0">
        <svg viewBox={viewBox} className={className}>
          {rings.map((r) => (
            <circle
              key={r}
              cx={london.x}
              cy={london.y}
              r={r}
              className={r === stageRing[active] && active < 2 ? 'map-ring map-ring-active' : 'map-ring'}
            />
          ))}
          {[0, 90, 180, 270].map((angle) => (
            <line
              key={angle}
              x1={london.x + rings[1] - tickLength / 2}
              x2={london.x + rings[1] + tickLength}
              y1={london.y}
              y2={london.y}
              transform={`rotate(${angle} ${london.x} ${london.y})`}
              className="map-ring"
            />
          ))}
        </svg>
      </div>
      <svg
        viewBox={viewBox}
        role="img"
        aria-label={stageText.mapLabel[stage]}
        className={className}
        style={{ '--ms-per-km': msPerKm } as CSSProperties}
      >
        {ukDots.map(([x, y, region, km]) => (
          <circle
            key={`${x},${y}`}
            cx={x}
            cy={y}
            r={radius}
            className={region <= active ? 'map-dot map-dot-lit' : 'map-dot'}
            style={{ '--km': km } as CSSProperties}
          />
        ))}
      </svg>
    </>
  )
}
