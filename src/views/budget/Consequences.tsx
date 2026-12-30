import type { ReactNode } from 'react'
import { Status } from '../../components/ui'
import { Section } from '../../components/View'
import { budgetText } from '../../content/budget'
import {
  averagePerDay,
  budgetWarnings,
  capOverPlan,
  perCity,
  investigationSpend,
  leadsAtTarget,
  leadToSaleRate,
  testSplit,
  type Result,
} from '../../domain/budget'
import { formatMoney, formatNumber, formatPercent, MISSING } from '../../domain/format'
import { cityOptions } from '../../domain/market'
import { usePlan } from '../../state/PlanProvider'

function Row<T>({ label, result, show, note }: { label: string; result: Result<T>; show: (value: T) => ReactNode; note?: string }) {
  return (
    <div className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
      <dt className="font-semibold">{label}</dt>
      <dd className="text-section font-semibold tabular-nums sm:row-span-2 sm:text-right">
        {result.ok ? (
          show(result.value)
        ) : (
          <>
            <span aria-hidden="true" className="text-muted">
              {MISSING}
            </span>
            <span className="sr-only">{budgetText.unknown}</span>
          </>
        )}
      </dd>
      <dd className="measure text-small text-muted">
        {result.ok ? result.working : result.needs}
        {note && <span className="mt-1 block">{note}</span>}
      </dd>
    </div>
  )
}

export function Consequences() {
  const { plan } = usePlan()
  const { budget } = plan
  const { market, startCities } = plan
  const money = (value: number) => formatMoney(value, market)
  const warnings = budgetWarnings(budget, market)
  const cities = cityOptions(market).length ? startCities.length : 0
  const share = cities ? perCity(budget, cities) : null
  const labels = budgetText.consequences

  return (
    <Section title={budgetText.consequencesTitle} description={budgetText.consequencesNote}>
      <div aria-live="polite">
        {warnings.length > 0 && (
          <ul className="mb-3 space-y-2 border-t border-line pt-3">
            {warnings.map((warning) => (
              <li key={warning.id}>
                <Status tone="warn">{warning.text}</Status>
              </li>
            ))}
          </ul>
        )}
      </div>
      <dl className="divide-y divide-line border-y border-line">
        <Row label={labels.average} result={averagePerDay(budget, market)} show={money} />
        {share && (
          <Row
            label={budgetText.perCity}
            result={share.ok ? { ...share, working: budgetText.perCityWorking(money(budget.ceiling!), cities) } : share}
            show={({ total, daily }) => budgetText.perCityValue(money(total), money(daily))}
            note={cities > 1 ? budgetText.perCityWarning : undefined}
          />
        )}
        <Row
          label={labels.cap}
          result={capOverPlan(budget, market)}
          show={({ exceedsCeiling }) => (
            <Status tone={exceedsCeiling ? 'warn' : 'good'} className="text-body">
              {exceedsCeiling ? budgetText.capExceeds : budgetText.capWithin}
            </Status>
          )}
        />
        <Row
          label={labels.split}
          result={testSplit(budget, market)}
          show={({ main, challenger }) => `${money(main)} and ${money(challenger)}`}
          note={budgetText.splitGuidance}
        />
        <Row label={labels.leads} result={leadsAtTarget(budget, market)} show={(n) => formatNumber(n, market)} />
        <Row
          label={labels.rate}
          result={leadToSaleRate(budget, market)}
          show={(n) => formatPercent(n, market)}
          note={budgetText.acquisitionGuidance}
        />
        <Row
          label={labels.investigate}
          result={investigationSpend(budget, market)}
          show={money}
          note={budgetText.diagnostic}
        />
      </dl>
    </Section>
  )
}
