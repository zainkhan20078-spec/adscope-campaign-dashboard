import { Checkbox, ConditionList, cx, GoodIcon, PendingIcon } from '../../components/ui'
import { areaName, areaPoints, areasText, confirmations } from '../../content/areas'
import { areaConditions } from '../../domain/gates'
import { stageArea } from '../../domain/market'
import { STAGE_IDS, type StageId } from '../../domain/plan'
import { usePlan } from '../../state/PlanProvider'
import { useToday } from '../../state/useToday'

export function AreaEntry({ area }: { area: StageId }) {
  const { plan, updateAreas } = usePlan()
  const today = useToday()
  const index = STAGE_IDS.indexOf(area)
  const own = STAGE_IDS.indexOf(plan.areas.current)
  const status = index === own ? 'current' : index < own ? 'reached' : 'later'
  const scope = stageArea(plan.market, area).description
  const points = areaPoints[area](plan.market)
  const { field, label, hint } = confirmations[area]

  return (
    <li className="border-t border-line py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-section font-semibold">
          {index + 1}. {areaName(plan.market, area)}
        </h3>
        <span
          className={cx(
            'inline-flex items-center gap-1.5 font-semibold',
            status === 'current' ? 'text-accent' : status === 'reached' ? 'text-good' : 'text-muted',
          )}
        >
          {status === 'current' ? (
            <span aria-hidden="true" className="size-2.5 rounded-full bg-current" />
          ) : status === 'reached' ? (
            <GoodIcon size={16} />
          ) : (
            <PendingIcon size={16} />
          )}
          <span className="self-baseline">{areasText.status[status]}</span>
        </span>
      </div>
      <p className="mt-1 measure">{scope}</p>
      <ul className="mt-1 list-disc pl-5 text-muted marker:text-control">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <h4 className="mt-4 mb-1 font-semibold">{areasText.conditionsTitle(plan.market, area)}</h4>
      <ConditionList conditions={areaConditions(plan, area, today)} />
      <Checkbox
        className="mt-3"
        label={label}
        hint={hint}
        checked={plan.areas[field]}
        onChange={(checked) => updateAreas({ [field]: checked })}
      />
    </li>
  )
}
