import { WeeklyBars } from '../../components/charts/WeeklyBars'
import { Section } from '../../components/View'
import { formatDate, type IsoDate } from '../../domain/dates'
import { formatMoney } from '../../domain/format'
import { stageArea } from '../../domain/market'
import type { Plan } from '../../domain/plan'
import { inWindow, planWindow } from '../../domain/metrics'
import { SERIES_LIMIT, weeklySeries } from '../../domain/weekly'

export function Trends({ plan, today }: { plan: Plan; today: IsoDate }) {
  const series = weeklySeries(plan.reports, today)
  const window = planWindow(plan, today)
  const outside = (weekStart: IsoDate) => !inWindow(window, weekStart)
  const target = plan.budget.targetCostPerQualifiedLead
  const areas = [...new Set(plan.reports.map((r) => r.area))]
  const money = (value: number) => formatMoney(value, plan.market)

  return (
    <Section
      title="Week by week"
      description={
        [
          areas.length > 1 && `Weeks from ${areas.map((a) => stageArea(plan.market, a).inSentence).join(' and ')} are added together.`,
          series.length === SERIES_LIMIT && `The latest ${SERIES_LIMIT} weeks are shown.`,
        ]
          .filter(Boolean)
          .join(' ') || undefined
      }
    >
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
        <WeeklyBars
          title="Cost per qualified lead"
          data={series.map((p) => ({
            label: formatDate(p.weekStart, plan.market),
            outside: outside(p.weekStart),
            value: p.costPerQualifiedLead,
            missing: p.qualifiedLeads === 0 ? 'No qualified leads' : undefined,
          }))}
          format={money}
          target={target === null ? null : { value: target, label: `Target ${money(target)}` }}
        />
        <WeeklyBars
          title="Spend"
          data={series.map((p) => ({ label: formatDate(p.weekStart, plan.market), value: p.spend, outside: outside(p.weekStart) }))}
          format={money}
        />
      </div>
    </Section>
  )
}
