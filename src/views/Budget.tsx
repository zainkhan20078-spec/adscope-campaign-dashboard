import { View } from '../components/View'
import { budgetText } from '../content/budget'
import { Consequences } from './budget/Consequences'
import { Guidance } from './budget/Guidance'
import { Limits } from './budget/Limits'
import { SpendSoFar } from './budget/SpendSoFar'

export function Budget() {
  return (
    <View
      title="Budget"
      description={
        <>
          {budgetText.description} {budgetText.noControl}
        </>
      }
    >
      <div className="grid items-start gap-x-10 gap-y-10 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <Limits />
        <Consequences />
      </div>
      <SpendSoFar />
      <Guidance />
    </View>
  )
}
