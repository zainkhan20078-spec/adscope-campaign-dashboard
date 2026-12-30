import type { ReactNode } from 'react'
import { cx } from './cx'

/** A row of figures divided by hairlines. */
export function Figures({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <dl className={cx('grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-x-6 gap-y-5', className)}>{children}</dl>
  )
}

interface FigureProps {
  label: string
  /** Already formatted; see domain/format. */
  value: ReactNode
  /** What the figure is compared with, or what is needed to calculate it. */
  note?: ReactNode
}

export function Figure({ label, value, note }: FigureProps) {
  return (
    <div className="border-t border-line pt-2">
      <dt className="text-small font-semibold text-muted">{label}</dt>
      <dd className="mt-0.5 text-figure font-semibold tabular-nums">{value}</dd>
      {note && <dd className="mt-0.5 text-small text-muted">{note}</dd>}
    </div>
  )
}
