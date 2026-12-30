import { useId, useRef, useState } from 'react'
import { markets } from '../content/markets'
import { setup } from '../content/setup'
import { cityChange, cityNames, cityOptions } from '../domain/market'
import { drafts } from '../state/drafts'
import { usePlan } from '../state/PlanProvider'
import { Button, Checkbox, ConfirmDialog, cx, Status } from './ui'

/**
 * The cities the first area covers, grouped by state or province. Changes save at once until weeks are
 * recorded; from then on they are gathered and confirmed together.
 */
export function StartCities({ className }: { className?: string }) {
  const { plan, setStartCities } = usePlan()
  const saved = plan.startCities.join()
  const [pending, setDraft] = useState(() => drafts.cities.get(plan.market, plan.id, saved))
  const [asking, setAsking] = useState(false)
  const [seen, setSeen] = useState(saved)
  const group = useRef<HTMLFieldSetElement>(null)
  const id = useId()

  // A choice saved from elsewhere (import, undo, another tab) replaces an unapplied one.
  if (seen !== saved) {
    setSeen(saved)
    setDraft(null)
  }

  const setPending = (next: readonly string[] | null) => {
    setDraft(next)
    if (next) drafts.cities.set(plan.market, plan.id, saved, next)
    else drafts.cities.clear(plan.market)
  }

  const options = cityOptions(plan.market)
  const chosen = pending ?? plan.startCities
  const regions = [...new Set(options.map((city) => city.region))].sort()
  const change = pending && cityChange(plan, pending)

  const choose = (next: readonly string[]) => {
    const found = cityChange(plan, next)
    if (found && !found.weeks) {
      setStartCities(next)
      setPending(null)
    } else setPending(!found && next.length ? null : next)
  }

  const settle = () => {
    setPending(null)
    // The buttons go with the pending choice, so focus returns to the group.
    requestAnimationFrame(() => group.current?.focus())
  }

  return (
    <fieldset ref={group} tabIndex={-1} className={cx('min-w-0', className)}>
      <legend className="sr-only">{setup.citiesTitle}</legend>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button onClick={() => choose(options.map((city) => city.id))}>{setup.selectAll}</Button>
        <Button onClick={() => choose([])}>{setup.clear}</Button>
        <p role="status" className="font-semibold tabular-nums">
          {setup.citiesCount(chosen.length, options.length)}
        </p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-4 gap-y-3 border-y border-line py-3">
        {regions.map((region) => (
          <div key={region} role="group" aria-labelledby={`${id}-${region}`}>
            <p id={`${id}-${region}`} className="text-small font-semibold text-muted">
              {region}
            </p>
            {options
              .filter((city) => city.region === region)
              .map((city) => (
                <Checkbox
                  key={city.id}
                  className="py-1 pointer-coarse:py-2"
                  label={city.name}
                  checked={chosen.includes(city.id)}
                  onChange={(on) => choose(on ? [...chosen, city.id] : chosen.filter((c) => c !== city.id))}
                />
              ))}
          </div>
        ))}
      </div>
      <div aria-live="polite" className="mt-2 space-y-2">
        {pending && !pending.length && (
          <p>
            <Status tone="warn">{setup.citiesNeeded}</Status>
          </p>
        )}
        {change && (
          <p>
            <Status tone="warn">{setup.citiesPending}</Status>
          </p>
        )}
      </div>
      {pending && (
        <div className="mt-2 flex flex-wrap gap-2">
          {change && (
            <Button variant="primary" onClick={() => setAsking(true)}>
              {setup.citiesApply}
            </Button>
          )}
          <Button onClick={settle}>{setup.citiesDiscard}</Button>
        </div>
      )}
      <ConfirmDialog
        open={asking && Boolean(change)}
        onClose={() => setAsking(false)}
        onConfirm={() => {
          setStartCities(pending!)
          settle()
        }}
        title={setup.citiesConfirmTitle}
        confirmLabel={setup.citiesConfirm}
      >
        {change &&
          setup
            .citiesConfirmLines(change.weeks, cityNames(plan.market, change.added), cityNames(plan.market, change.removed))
            .map((line) => (
              <span key={line} className="mb-2 block">
                {line}
              </span>
            ))}
        <span className="block">{markets[plan.market].stages[0].description}</span>
      </ConfirmDialog>
    </fieldset>
  )
}
