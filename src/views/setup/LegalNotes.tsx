import { useEffect, useRef } from 'react'
import { Section } from '../../components/View'
import { legalDisclaimer, markets } from '../../content/markets'
import { setup } from '../../content/setup'
import { formatDate } from '../../domain/dates'
import { usePlan } from '../../state/PlanProvider'

export function LegalNotes() {
  const { plan } = usePlan()
  const box = useRef<HTMLDivElement>(null)

  // Reached by a link from another view. The page scrolls to its top first, so this waits a frame.
  useEffect(() => {
    if (!location.hash.endsWith('?legal')) return
    const frame = requestAnimationFrame(() => box.current!.focus())
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div ref={box} tabIndex={-1} className="scroll-mt-4 rounded-control">
    <Section title={setup.legalTitle} description={legalDisclaimer}>
      <dl className="border-b border-line">
        {markets[plan.market].legalNotes.map((note) => (
          <div key={note.text} className="grid gap-x-8 gap-y-1 border-t border-line py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <dt className="font-semibold">{note.topic}</dt>
            <dd className="measure">
              {note.text}
              <ul className="mt-1 text-small">
                {note.sources.map((source) => (
                  <li key={source.url} className="py-0.5">
                    <a href={source.url} target="_blank" rel="noreferrer" className="rounded-control font-semibold wrap-break-word underline underline-offset-3">
                      {source.name}
                      <span className="sr-only">, opens in a new tab</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="text-small text-muted">
                {setup.legalChecked} {formatDate(note.checked, plan.market, 'long')}.
              </p>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
    </div>
  )
}
