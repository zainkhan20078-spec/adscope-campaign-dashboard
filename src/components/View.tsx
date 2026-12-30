import { useEffect, useId, useRef, type ReactNode } from 'react'
import { hasNavigated } from '../app/router'
import { cx } from './ui/cx'

interface ViewProps {
  title: string
  description?: ReactNode
  /** Buttons for the whole view, at the right of the title. */
  actions?: ReactNode
  children?: ReactNode
}

/** A page: sets the document title, takes focus after navigation and spaces its sections. */
export function View({ title, description, actions, children }: ViewProps) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `${title} · Catchment`
  }, [title])

  useEffect(() => {
    // A control that redraws the page it is on, such as the country choice, keeps focus.
    if (!hasNavigated() || document.activeElement?.closest('[data-keeps-focus]')) return
    heading.current!.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 ref={heading} tabIndex={-1} className="text-title font-semibold outline-none">
            {title}
          </h1>
          {description && <p className="mt-1 measure text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-6 flex flex-col gap-10">{children}</div>}
    </>
  )
}

interface SectionProps {
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
}

export function Section({ title, description, actions, children, className }: SectionProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cx('min-w-0', className)}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h2 id={id} className="text-section font-semibold">
            {title}
          </h2>
          {description && <p className="measure text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  )
}
