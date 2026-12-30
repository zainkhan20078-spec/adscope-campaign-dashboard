import { Section } from '../../components/View'
import { Status } from '../../components/ui'
import { actionText, destinations, overview } from '../../content/overview'
import type { NextAction } from '../../domain/overview'
import { usePlan } from '../../state/PlanProvider'

export function NextActions({ actions, running }: { actions: NextAction[]; running: boolean }) {
  const { market } = usePlan().plan
  return (
    <Section title={overview.actionsTitle}>
      {actions.length === 0 ? (
        <div className="border-y border-line py-4">
          <Status tone="good">{overview.nothingTitle}</Status>
          <p className="text-muted">{overview.nothingBody}</p>
        </div>
      ) : (
        <ol className="divide-y divide-line border-y border-line">
          {actions.map((action) => {
            const { tag, tone, title, detail } = actionText(action, market)
            return (
              <li key={`${action.id}-${'area' in action ? action.area : ''}`}>
                <a href={action.href} className="group flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 hover:bg-chrome">
                  <Status tone={tone} className="w-full shrink-0 sm:w-36">
                    {tag}
                  </Status>
                  <span className="block min-w-52 flex-1">
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-muted">{detail}</span>
                  </span>
                  <span className="font-semibold underline underline-offset-3 group-hover:decoration-2">
                    <span className="sr-only">Go to </span>
                    {destinations[action.href]}
                  </span>
                </a>
              </li>
            )
          })}
        </ol>
      )}
      {running && <p className="mt-2 text-small text-muted">{overview.dailyChecks}</p>}
    </Section>
  )
}
