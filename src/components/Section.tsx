import type { ReactNode } from 'react'
import { sections, type SectionId } from '../content/navigation'

interface SectionProps {
  id: SectionId
  /** At most one sentence. */
  intro?: ReactNode
  /** Controls aligned with the heading. */
  actions?: ReactNode
  children?: ReactNode
}

export function Section({ id, intro, actions, children }: SectionProps) {
  const headingId = `${id}-title`
  return (
    <section id={id} aria-labelledby={headingId} className="mt-18 min-w-0 rail:mt-28">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 id={headingId} className="type-title">
            {sections[id].title}
          </h2>
          {intro && <p className="mt-3 measure text-muted">{intro}</p>}
        </div>
        {actions}
      </div>
      <div className="mt-8">{children}</div>
    </section>
  )
}
