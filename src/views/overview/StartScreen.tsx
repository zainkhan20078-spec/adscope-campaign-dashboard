import { Button, cx, GoodIcon } from '../../components/ui'
import { MARKET_IDS, markets } from '../../content/markets'
import type { MarketId } from '../../content/markets/types'
import { overview } from '../../content/overview'
import { isEmptyPlan } from '../../domain/plan'
import { usePlan } from '../../state/PlanProvider'

export function StartScreen({ onExample }: { onExample: () => void }) {
  const { plan, planFor, switchMarket } = usePlan()

  const choose = (market: MarketId) => {
    switchMarket(market)
    // The page is redrawn for the new country, so focus is put back on the choice or on the heading.
    requestAnimationFrame(() =>
      (
        document.querySelector<HTMLElement>(`[data-market="${market}"]`) ??
        document.querySelector<HTMLElement>('#main h1')
      )?.focus(),
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="min-w-0 border-t border-line pt-6">
        <legend className="float-left mb-1 w-full text-section font-semibold">{overview.marketTitle}</legend>
        <p className="clear-left measure text-muted">{overview.marketNote}</p>
        <div className="mt-3 grid max-w-3xl gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {MARKET_IDS.map((id) => {
            const chosen = id === plan.market
            const saved = !isEmptyPlan(planFor(id))
            return (
              <button
                key={id}
                type="button"
                data-market={id}
                aria-pressed={chosen}
                onClick={() => choose(id)}
                className={cx(
                  'flex min-h-14 items-center justify-between gap-2 rounded-control border px-3 py-2 text-left',
                  chosen ? 'border-accent bg-accent-soft' : 'border-control hover:border-ink hover:bg-chrome',
                )}
              >
                <span>
                  <span className="block font-semibold">{markets[id].country}</span>
                  <span className="block text-small text-muted">
                    {markets[id].currencyLabel}
                    {saved && `, ${overview.marketSaved.toLowerCase()}`}
                  </span>
                </span>
                {chosen && <GoodIcon size={18} className="shrink-0 text-accent" />}
              </button>
            )
          })}
        </div>
      </fieldset>
      <section aria-labelledby="start-title" className="border-t border-line pt-6">
        <h2 id="start-title" className="text-section font-semibold">
          {overview.emptyTitle}
        </h2>
        <div className="mt-2 measure space-y-2 text-muted">
          {overview.emptyBody.map((sentence) => (
            <p key={sentence}>{sentence}</p>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="primary" href="#/setup">
            {overview.start}
          </Button>
          <Button onClick={onExample}>{overview.example}</Button>
        </div>
      </section>
    </div>
  )
}
