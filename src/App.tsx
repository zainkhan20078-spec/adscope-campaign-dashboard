import type { ComponentType } from 'react'
import { AppShell } from './app/AppShell'
import { useRoute } from './app/router'
import type { RouteId } from './app/routes'
import { PlanProvider, usePlan } from './state/PlanProvider'
import { Areas } from './views/Areas'
import { Budget } from './views/Budget'
import { Calendar } from './views/Calendar'
import { Creative } from './views/Creative'
import { Overview } from './views/Overview'
import { Reports } from './views/Reports'
import { Setup } from './views/Setup'

const views: Record<RouteId, ComponentType> = {
  overview: Overview,
  setup: Setup,
  areas: Areas,
  budget: Budget,
  calendar: Calendar,
  creative: Creative,
  reports: Reports,
}

/** Redrawn for each country, so nothing half chosen on one plan's page carries over to another's. */
function CurrentView({ route }: { route: RouteId }) {
  const { plan } = usePlan()
  const Current = views[route]
  return <Current key={plan.market} />
}

export default function App() {
  const route = useRoute()
  return (
    <PlanProvider>
      <AppShell route={route}>
        <CurrentView route={route} />
      </AppShell>
    </PlanProvider>
  )
}
