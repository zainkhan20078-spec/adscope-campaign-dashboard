import { AreaMap } from '../../components/AreaMap'
import { ConditionList, cx } from '../../components/ui'
import { Section } from '../../components/View'
import { areaName, areasText, mapNotes } from '../../content/areas'
import { overview } from '../../content/overview'
import type { IsoDate } from '../../domain/dates'
import { areaConditions } from '../../domain/gates'
import type { Plan } from '../../domain/plan'

export function CurrentArea({ plan, today }: { plan: Plan; today: IsoDate }) {
  const area = plan.areas.current
  // The UK is tall and narrow; the other maps are wide and need the width to stay legible.
  const tall = plan.market === 'uk'
  return (
    <Section title={overview.areaTitle(areaName(plan.market, area))}>
      <div className="flex flex-wrap items-start gap-6 xl:flex-col">
        <figure className={cx(tall ? 'w-36' : 'w-full max-w-80')}>
          <AreaMap plan={plan} area={area} className="h-auto w-full" />
          <figcaption className="mt-3 text-small text-muted">{mapNotes[plan.market]}</figcaption>
        </figure>
        <div className="min-w-60 flex-1 xl:w-full">
          <h3 className="mb-1 font-semibold">{areasText.conditionsTitle(plan.market, area)}</h3>
          <ConditionList conditions={areaConditions(plan, area, today)} />
          <a href="#/areas" className="mt-1 inline-flex min-h-control items-center rounded-control font-semibold underline underline-offset-3">
            {overview.areaLink}
          </a>
        </div>
      </div>
    </Section>
  )
}
