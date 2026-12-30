import { useState } from 'react'
import { Button } from '../components/Button'
import { UkMap } from '../components/UkMap'
import { facts, hero, locationNote, measures, measuresLabel, workingAssumption } from '../content/plan'
import { stages, stageText, type StageId } from '../content/stages'

export function Hero() {
  const [stage, setStage] = useState<StageId>('london')

  return (
    <section id="overview" aria-labelledby="overview-title">
      <div className="overflow-hidden rounded-hero surface-panel lg:grid lg:min-h-[42rem] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-x-8">
        <div className="min-w-0 px-5 pt-8 pb-6 sm:px-10 sm:pt-12 lg:py-11 lg:pr-0 xl:pl-14">
          <h1 id="overview-title" className="type-display">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-pretty text-on-panel-muted">{hero.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="primary" href={hero.primaryAction.href}>
              {hero.primaryAction.label}
            </Button>
            <Button href={hero.secondaryAction.href}>{hero.secondaryAction.label}</Button>
          </div>

          <fieldset className="mt-9 min-w-0">
            <legend className="type-sub">{stageText.selectorLabel}</legend>
            <div className="mt-3 grid max-w-md grid-cols-[1fr_1.2fr_1.5fr] gap-1 rounded-control border border-control p-1">
              {stages.map((item) => (
                <label
                  key={item.id}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-[7px] px-2 text-center type-small leading-tight font-semibold hover:bg-on-panel/10 has-checked:bg-lime has-checked:text-on-lime has-focus-visible:outline-3 has-focus-visible:outline-offset-6 has-focus-visible:outline-lime"
                >
                  <input
                    type="radio"
                    name="stage"
                    value={item.id}
                    checked={stage === item.id}
                    onChange={() => setStage(item.id)}
                    className="sr-only"
                  />
                  {item.name}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Every stage occupies the same cell, so the tallest one fixes the height. */}
          <div className="mt-5 grid max-w-md" aria-live="polite">
            {stages.map((item) => (
              <div key={item.id} className={`col-start-1 row-start-1 ${item.id === stage ? '' : 'invisible'}`}>
                <p className="type-small text-on-panel-muted">{item.status}</p>
                <p className="mt-1">{item.description}</p>
                <h2 className="mt-4 border-t border-on-panel/20 pt-4 type-small font-bold">{stageText.gateLabel}</h2>
                <p className="mt-1 type-small text-on-panel-muted">{item.gate}</p>
              </div>
            ))}
          </div>
        </div>

        {/* The map has its own column, so neither dots nor scope rings can reach the text. */}
        <div className="relative h-[36rem] overflow-hidden lg:h-auto">
          <UkMap
            stage={stage}
            className="absolute top-4 left-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] overflow-visible lg:top-6 lg:left-0 lg:h-[calc(100%-3rem)] lg:w-[calc(100%-1.5rem)]"
          />
        </div>
      </div>

      <dl className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.term}>
            <dt className="type-small text-muted">{fact.term}</dt>
            <dd className="mt-1 text-2xl leading-tight font-semibold">{fact.value}</dd>
            <dd className="mt-1 type-small text-muted">{fact.note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-x-12 gap-y-6 border-t border-line pt-6 md:grid-cols-[2fr_1fr]">
        <div>
          <h2 className="type-sub">{workingAssumption.title}</h2>
          <p className="mt-2 measure type-small text-muted">{workingAssumption.body}</p>
        </div>
        <div>
          <h2 className="type-sub">{locationNote.title}</h2>
          <p className="mt-2 type-small text-muted">{locationNote.body}</p>
        </div>
      </div>

      <h2 className="sr-only">{measuresLabel}</h2>
      <dl className="mt-8 grid border-y border-line sm:grid-cols-2 lg:grid-cols-4">
        {measures.map((measure) => (
          <div
            key={measure.label}
            className="border-line py-5 max-sm:not-first:border-t sm:pr-5 sm:max-lg:nth-[n+3]:border-t sm:max-lg:even:border-l sm:max-lg:even:pl-5 lg:not-first:border-l lg:not-first:pl-5"
          >
            <dt className="type-small font-semibold">{measure.label}</dt>
            <dd className="mt-1 type-sub font-normal text-muted">{measure.value}</dd>
            <dd className="mt-1 type-small text-muted">{measure.note}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
