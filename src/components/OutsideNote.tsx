import type { Pacing } from '../domain/metrics'
import { outsideText } from '../domain/pacingNotes'
import { usePlan } from '../state/PlanProvider'
import { Status } from './ui'

/** Says what the figures above leave out, in the same words on every screen. */
export function OutsideNote({ data }: { data: Pick<Pacing, 'outsideRecords' | 'outsideSpend'> }) {
  const { plan } = usePlan()
  const text = outsideText(data, plan.market)
  return (
    text && (
      <p className="mt-3">
        <Status tone="warn">{text}</Status>
      </p>
    )
  )
}
