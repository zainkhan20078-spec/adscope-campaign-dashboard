import { MARKET_IDS, markets } from '../content/markets'
import { usePlan } from '../state/PlanProvider'
import { SelectField } from './ui'

/** Which country's plan is shown. Focus stays here while the page changes, so arrow keys keep working. */
export function CountrySelect() {
  const { plan, switchMarket } = usePlan()
  return (
    <div data-keeps-focus>
      <SelectField
        label="Country"
        value={plan.market}
        onChange={switchMarket}
        options={MARKET_IDS.map((id) => ({ value: id, label: `${markets[id].country} (${markets[id].currencyLabel})` }))}
      />
    </div>
  )
}
