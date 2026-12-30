import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type TdHTMLAttributes, type ThHTMLAttributes } from 'react'
import { cx } from './cx'

interface TableProps {
  /** Names the table; shown only to screen readers. */
  caption: string
  children: ReactNode
  /** For a minimum width, so columns scroll sideways rather than crush, for example "min-w-160". */
  className?: string
}

export function Table({ caption, children, className }: TableProps) {
  const box = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)

  useEffect(() => {
    const element = box.current!
    const observer = new ResizeObserver(() => setScrolls(element.scrollWidth > element.clientWidth))
    observer.observe(element)
    observer.observe(element.firstElementChild!)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={box}
      // A region that scrolls must be reachable by keyboard.
      {...(scrolls && { tabIndex: 0, role: 'region', 'aria-label': `${caption}, scrolls sideways` })}
      className="relative overflow-x-auto rounded-panel border border-line"
    >
      <table className={cx('w-full border-collapse text-left', className)}>
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  )
}

export const THead = ({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) => (
  <thead {...props} className={cx('bg-chrome text-small', className)} />
)

export const TBody = (props: HTMLAttributes<HTMLTableSectionElement>) => <tbody {...props} />

export const Tr = ({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    {...props}
    className={cx('border-line not-first:border-t [tbody>&:first-child]:border-t', className)}
  />
)

/** Column header by default; give `scope="row"` for the first cell of a row. */
export const Th = ({ numeric, className, scope = 'col', ...props }: ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) => (
  <th
    {...props}
    scope={scope}
    className={cx(
      'px-3 py-2 font-semibold',
      scope === 'col' ? 'align-bottom' : 'align-top',
      numeric && 'text-right',
      className,
    )}
  />
)

export const Td = ({ numeric, className, ...props }: TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) => (
  <td {...props} className={cx('px-3 py-2 align-top', numeric && 'text-right tabular-nums', className)} />
)
