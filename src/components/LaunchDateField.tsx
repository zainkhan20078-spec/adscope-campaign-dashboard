import type { ReactNode } from 'react'
import { launchMoveText } from '../content/setup'
import type { IsoDate } from '../domain/dates'
import { launchMove } from '../domain/launch'
import { usePlan } from '../state/PlanProvider'
import { useToday } from '../state/useToday'
import { ConfirmDialog, DateField } from './ui'

/** The launch date, which asks before moving records or published posts. */
export function LaunchDateField({ label, hint, className }: { label: string; hint?: ReactNode; className?: string }) {
  const { plan, setLaunchDate, askLaunchDate } = usePlan()
  const today = useToday()

  return (
    <DateField
      label={label}
      market={plan.market}
      hint={hint}
      className={className}
      snapToMonday
      value={plan.launchDate}
      onChange={(date: IsoDate | null) => {
        if (launchMove(plan, date, today)) askLaunchDate(date)
        else setLaunchDate(date)
      }}
    />
  )
}

/** Render once, outside the views, so that leaving the page does not drop the question. */
export function LaunchMoveDialog() {
  const { plan, setLaunchDate, launchAsk, askLaunchDate } = usePlan()
  const today = useToday()
  const move = launchAsk === undefined ? null : launchMove(plan, launchAsk, today)

  return (
    <ConfirmDialog
      open={move !== null}
      onClose={() => {
        askLaunchDate(undefined)
        // The field that asked may be gone, and focus with it.
        requestAnimationFrame(() => {
          if (document.activeElement === document.body) document.querySelector<HTMLElement>('#main h1')?.focus()
        })
      }}
      onConfirm={() => move && setLaunchDate(move.to)}
      title={move ? launchMoveText.title(move.to, plan.market) : ''}
      confirmLabel={move ? launchMoveText.confirm(move.to) : ''}
    >
      {move &&
        launchMoveText.lines(move, plan.market).map((line) => (
          <span key={line} className="mb-2 block">
            {line}
          </span>
        ))}
    </ConfirmDialog>
  )
}
