import { OutsideNote } from '../../components/OutsideNote'
import { Figure, Figures, Status } from '../../components/ui'
import { diagnosticText, reportsText, unrecordedNote } from '../../content/reports'
import { formatMoney, formatNumber, formatTimes } from '../../domain/format'
import { stageArea } from '../../domain/market'
import { diagnostic, type Diagnostic } from '../../domain/gates'
import type { IsoDate } from '../../domain/dates'
import { overallMetric, pacing, splitByWindow, totals } from '../../domain/metrics'
import { STAGE_IDS, type Plan } from '../../domain/plan'

export function Summary({ plan, today }: { plan: Plan; today: IsoDate }) {
  const { inside } = splitByWindow(plan, today)
  const spending = pacing(plan, today)
  const sum = totals(inside)
  const complete = inside.filter((r) => r.complete).length
  const target = plan.budget.targetCostPerQualifiedLead
  const { market } = plan
  const money = (value: number | null) => formatMoney(value, market)

  // The current area always, and any other area that has reached the check line.
  const checks = STAGE_IDS.map((area) => diagnostic(plan, area, today)).filter(
    (d) => d.area === plan.areas.current || d.state === 'investigate' || d.state === 'unknown',
  )

  // Green only when nothing is absent from the record.
  const tone = (d: Diagnostic) =>
    d.state === 'investigate' || d.state === 'unknown'
      ? 'warn'
      : d.state === 'ok' && !spending.missingWeeks.length && !spending.blankSpendWeeks.length
        ? 'good'
        : 'neutral'

  return (
    <section aria-label={spending.outsideRecords ? reportsText.insideLabel : 'All recorded weeks'} className="flex flex-col gap-4">
      <Figures className="grid-cols-2! sm:grid-cols-3! 2xl:grid-cols-6!">
        <Figure
          label="Spend"
          value={money(sum.spend)}
          note={plan.budget.ceiling === null ? reportsText.insideLabel : `of ${money(plan.budget.ceiling)} ceiling`}
        />
        <Figure
          label="Qualified leads"
          value={formatNumber(sum.qualifiedLeads, market)}
          note={`${complete} of ${inside.length} records complete`}
        />
        <Figure
          label="Cost per qualified lead"
          value={money(overallMetric(inside, 'costPerQualifiedLead'))}
          note={target === null ? <a href="#/budget" className="underline underline-offset-3">Set a target</a> : `Target ${money(target)}`}
        />
        <Figure label="Sales" value={formatNumber(sum.sales, market)} note="Attributed" />
        <Figure label="Attributed revenue" value={money(sum.revenue)} note="Not verified revenue" />
        <Figure label="Return on ad spend" value={formatTimes(overallMetric(inside, 'roas'), market)} note="Revenue, not profit" />
      </Figures>
      <OutsideNote data={spending} />
      <div className="flex flex-col gap-1.5">
        {checks.map((d) => (
          <p key={d.area} className="flex flex-wrap items-start gap-x-3">
            <Status tone={tone(d)}>{d.state === 'investigate' ? 'Investigate' : 'Spend check'}</Status>
            <span className="min-w-60 flex-1">
              {diagnosticText[d.state](d, stageArea(market, d.area).inSentence, market)}
              {d.state === 'ok' && spending.missingWeeks.length > 0 && ` ${unrecordedNote(spending.missingWeeks)}`}
              {d.state === 'no-target' && (
                <>
                  {' '}
                  <a href="#/budget" className="font-semibold underline underline-offset-3">
                    Go to Budget
                  </a>
                </>
              )}
            </span>
          </p>
        ))}
        <p className="measure text-muted">{reportsText.attributionGuidance}</p>
      </div>
    </section>
  )
}
