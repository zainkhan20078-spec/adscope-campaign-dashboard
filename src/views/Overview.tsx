import { PacingChart } from '../components/charts/PacingChart'
import { View } from '../components/View'
import { overview, positionText } from '../content/overview'
import { headline, nextActions, planPosition } from '../domain/overview'
import { pacing } from '../domain/metrics'
import { isEmptyPlan } from '../domain/plan'
import { usePlan } from '../state/PlanProvider'
import { useToday } from '../state/useToday'
import { CurrentArea } from './overview/CurrentArea'
import { KeyFigures } from './overview/KeyFigures'
import { NextActions } from './overview/NextActions'
import { StartScreen } from './overview/StartScreen'

export function Overview() {
  const { plan, loadExample } = usePlan()
  const today = useToday()

  if (isEmptyPlan(plan)) {
    return (
      <View title="Overview">
        <StartScreen
          onExample={() => {
            loadExample()
            // The button goes with the start screen, so focus moves to the heading that stays.
            document.querySelector<HTMLElement>('#main h1')!.focus()
          }}
        />
      </View>
    )
  }

  return (
    <View
      title="Overview"
      description={
        <span className="block text-section text-ink">
          <strong className="font-semibold break-words">{plan.business.name.trim() || overview.unnamed}</strong>
          <span className="block text-muted">{positionText(planPosition(plan.launchDate, today), plan.market)}</span>
        </span>
      }
    >
      <KeyFigures figures={headline(plan, today)} />
      <div className="grid gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-10">
          <NextActions actions={nextActions(plan, today)} running={planPosition(plan.launchDate, today).kind === 'running'} />
          <PacingChart pacing={pacing(plan, today)} market={plan.market} />
        </div>
        <CurrentArea plan={plan} today={today} />
      </div>
    </View>
  )
}
