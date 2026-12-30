import { useId } from 'react'
import { cx } from './cx'

interface MeterProps {
  label: string
  value: number
  max: number
  /** The reading in words, for example "£817 of £1,200". Shown and spoken. */
  valueText: string
  /** A reference point on the same scale, for example the even-pace figure. */
  marker?: { value: number; label: string }
  className?: string
}

export function Meter({ label, value, max, valueText, marker, className }: MeterProps) {
  const id = useId()
  const share = (n: number) => `${max > 0 ? Math.min(100, Math.max(0, (n / max) * 100)) : 0}%`
  const over = value > max
  return (
    <div className={className}>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4">
        <span id={id} className="font-semibold">
          {label}
        </span>
        <span className={cx('tabular-nums', over && 'font-semibold text-bad')}>
          {valueText}
          {over && ', over the limit'}
        </span>
      </div>
      <div
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(value, max)}
        aria-valuetext={marker ? `${valueText}. ${marker.label}` : valueText}
        className="relative h-2.5 rounded-mark bg-data-soft"
      >
        <span className={cx('block h-full rounded-mark', over ? 'bg-bad' : 'bg-data')} style={{ width: share(value) }} />
        {marker && (
          <span aria-hidden="true" className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-ink" style={{ left: share(marker.value) }} />
        )}
      </div>
      {marker && <p className="mt-1.5 text-small text-muted">{marker.label}</p>}
    </div>
  )
}
