import { PacingChart } from '../../components/charts/PacingChart'
import { Button, Meter, Status } from '../../components/ui'
import { Section } from '../../components/View'
import { budgetText } from '../../content/budget'
import { formatMoney } from '../../domain/format'
import { pacing } from '../../domain/metrics'
import { pacingNotes } from '../../domain/pacingNotes'
import { usePlan } from '../../state/PlanProvider'
import { useToday } from '../../state/useToday'

export function SpendSoFar() {
  const { plan } = usePlan()
  const data = pacing(plan, useToday())
  const money = (value: number) => formatMoney(value, plan.market)
  const { spend, ceiling, expected, outsideRecords } = data

  if (spend === null && outsideRecords === 0) {
    return (
      <Section title={budgetText.pacingTitle}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-line py-4">
          <p className="measure text-muted">{budgetText.noSpend}</p>
          <Button href="#/reports">{budgetText.addReport}</Button>
        </div>
      </Section>
    )
  }

  const notes = pacingNotes(data, plan.market)

  return (
    <Section title={budgetText.pacingTitle}>
      <div className="max-w-3xl space-y-5">
        {ceiling === null ? (
          <p className="text-muted">{budgetText.noCeiling}</p>
        ) : (
          <Meter
            label={budgetText.meterLabel}
            value={spend ?? 0}
            max={ceiling}
            valueText={`${money(spend ?? 0)} of ${money(ceiling)}`}
            marker={
              expected !== null && data.status === 'running'
                ? { value: expected, label: `${budgetText.paceMarker} ${money(Math.round(expected))}` }
                : undefined
            }
          />
        )}
        {notes.length > 0 && (
          <ul className="space-y-1">
            {notes.map((note) => (
              <li key={note}>
                <Status tone="warn">{note}</Status>
              </li>
            ))}
          </ul>
        )}
        <PacingChart pacing={data} market={plan.market} />
      </div>
    </Section>
  )
}
