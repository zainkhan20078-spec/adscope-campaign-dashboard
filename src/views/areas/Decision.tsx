import { useEffect, useId, useRef, useState } from 'react'
import { Button, ConfirmDialog, Status } from '../../components/ui'
import { areasText, missingText } from '../../content/areas'
import { advanceableArea, areaConditions, countedFrom, nextArea } from '../../domain/gates'
import { outsideText } from '../../domain/pacingNotes'
import { pacing } from '../../domain/metrics'
import { STAGE_IDS } from '../../domain/plan'
import { usePlan } from '../../state/PlanProvider'
import { useToday } from '../../state/useToday'

/** Where the plan is, whether it may widen, and the two moves the reader can make. */
export function Decision({ onMoved }: { onMoved: () => void }) {
  const { plan, moveArea, readPlan } = usePlan()
  const today = useToday()
  const [asking, setAsking] = useState<'widen' | 'return' | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const titleId = useId()

  const current = plan.areas.current
  const { market } = plan
  const next = nextArea(current)
  const previous = STAGE_IDS[STAGE_IDS.indexOf(current) - 1] ?? null
  const conditions = areaConditions(plan, current, today)
  const missing = conditions.filter((c) => c.state !== 'met')
  const spending = pacing(plan, today)
  const spent = [areasText.spendLine(market, spending.spend, spending.ceiling), outsideText(spending, market)].filter(Boolean).join(' ')

  // The button just used may be gone, so focus goes to the heading that reports the result.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    heading.current!.focus()
  }, [current])

  const move = (area: typeof current, undoLabel?: string) => {
    moved.current = true
    moveArea(area, undoLabel)
    onMoved()
  }

  return (
    <section aria-labelledby={titleId} className="border-y border-line py-5">
      <h2 ref={heading} tabIndex={-1} id={titleId} className="rounded-control text-section font-semibold">
        {areasText.decisionTitle(market, current)}
      </h2>
      <div className="mt-2">
        <Status tone={missing.length === 0 ? 'good' : 'warn'}>
          {next
            ? missing.length === 0
              ? areasText.ready(market, next)
              : areasText.notReady(market, next)
            : missing.length === 0
              ? areasText.viable
              : areasText.notViable}
        </Status>
        {missing.length > 0 && (
          <ul className="mt-1 measure list-disc pl-10">
            {missing.map((c) => (
              <li key={c.id}>{missingText(market, c, current, countedFrom(plan, current))}</li>
            ))}
          </ul>
        )}
      </div>
      {next && (
        <p className="mt-2 measure text-muted">
          {missing.length === 0 ? areasText.advanceNote : areasText.earlyNote} {areasText.locationNote}
        </p>
      )}
      {previous && <p className="mt-2 measure text-muted">{areasText.returnNote}</p>}
      {((next && missing.length === 0) || previous) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {next && missing.length === 0 && (
            <Button variant="primary" onClick={() => setAsking('widen')}>
              {areasText.advanceButton(market, next)}
            </Button>
          )}
          {previous && <Button onClick={() => setAsking('return')}>{areasText.returnButton(market, previous)}</Button>}
        </div>
      )}

      {next && (
        <ConfirmDialog
          // Another tab can withdraw a condition while this is open.
          open={asking === 'widen' && missing.length === 0}
          onClose={() => setAsking(null)}
          onConfirm={() => advanceableArea(readPlan(), today) === next && move(next)}
          title={areasText.advanceTitle(market, next)}
          confirmLabel={areasText.advanceButton(market, next)}
        >
          {conditions.map((c) => (
            <span key={c.id} className="mb-2 block">
              <strong className="block font-semibold text-ink">{c.label}</strong>
              {c.detail}
            </span>
          ))}
          <span className="mb-2 block">{spent}</span>
          <span className="block">{areasText.advanceEffect}</span>
        </ConfirmDialog>
      )}
      {previous && (
        <ConfirmDialog
          open={asking === 'return'}
          onClose={() => setAsking(null)}
          onConfirm={() => move(previous, areasText.returned(market, previous))}
          title={areasText.returnTitle(market, previous)}
          confirmLabel={areasText.returnButton(market, previous)}
        >
          <span className="mb-2 block">
            {areasText.leaving(market, current)} {spent}
          </span>
          <span className="block">{areasText.returnEffect}</span>
        </ConfirmDialog>
      )}
    </section>
  )
}
