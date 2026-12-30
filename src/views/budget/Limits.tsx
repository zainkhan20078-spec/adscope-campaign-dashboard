import { NumberField } from '../../components/ui'
import { Section } from '../../components/View'
import { budgetText } from '../../content/budget'
import { markets } from '../../content/markets'
import { usePlan } from '../../state/PlanProvider'

export function Limits() {
  const { plan, updateBudget } = usePlan()
  const { budget } = plan
  const { fields } = budgetText

  return (
    <Section title={budgetText.limitsTitle} description={`${budgetText.ceilingGuidance} Amounts are in ${markets[plan.market].currencyName}.`}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
        <NumberField
          kind="money"
          market={plan.market}
          label={fields.ceiling.label}
          hint={fields.ceiling.hint}
          value={budget.ceiling}
          onChange={(ceiling) => updateBudget({ ceiling })}
        />
        <NumberField
          kind="money"
          market={plan.market}
          label={fields.dailyCap.label}
          hint={fields.dailyCap.hint}
          value={budget.dailyCap}
          onChange={(dailyCap) => updateBudget({ dailyCap })}
        />
        <NumberField
          kind="money"
          market={plan.market}
          label={fields.target.label}
          hint={budgetText.targetGuidance}
          value={budget.targetCostPerQualifiedLead}
          onChange={(targetCostPerQualifiedLead) => updateBudget({ targetCostPerQualifiedLead })}
        />
        <NumberField
          kind="money"
          market={plan.market}
          label={fields.maxAcquisition.label}
          hint={fields.maxAcquisition.hint}
          value={budget.maxAcquisitionCost}
          onChange={(maxAcquisitionCost) => updateBudget({ maxAcquisitionCost })}
        />
        <NumberField
          market={plan.market}
          label={fields.mainShare.label}
          hint={fields.mainShare.hint}
          suffix="%"
          max={100}
          value={budget.mainShare}
          onChange={(mainShare) => updateBudget({ mainShare: mainShare ?? 80 })}
        />
      </div>
    </Section>
  )
}
