import type { ReactNode } from 'react'
import { cx } from './cx'
import { ChevronRightIcon } from './icons'

/** Guidance that is there when wanted. */
export function Disclosure({ summary, children, className, open }: { summary: string; children: ReactNode; className?: string; open?: boolean }) {
  return (
    <details open={open} className={cx('group', className)}>
      <summary className="inline-flex min-h-control cursor-pointer list-none items-center gap-1.5 rounded-control pr-1 font-semibold [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon size={16} className="shrink-0 text-muted group-open:rotate-90" />
        {summary}
      </summary>
      <div className="mt-1 measure space-y-2 pl-5.5 text-muted">{children}</div>
    </details>
  )
}
