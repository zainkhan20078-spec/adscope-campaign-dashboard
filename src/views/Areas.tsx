import { useState } from 'react'
import { AreaMap } from '../components/AreaMap'
import { StartCities } from '../components/StartCities'
import { Disclosure, SegmentedControl } from '../components/ui'
import { Section, View } from '../components/View'
import { areaName, areasText, mapNotes } from '../content/areas'
import { setup } from '../content/setup'
import { cityOptions } from '../domain/market'
import { isEmptyPlan, STAGE_IDS, type StageId } from '../domain/plan'
import { drafts } from '../state/drafts'
import { usePlan } from '../state/PlanProvider'
import { AreaEntry } from './areas/AreaEntry'
import { CampaignNotes } from './areas/CampaignNotes'
import { Decision } from './areas/Decision'

export function Areas() {
  const { plan } = usePlan()
  const { market } = plan
  const current = plan.areas.current
  // null follows the plan, so the map moves with it after widening, returning or undoing.
  const [picked, setPicked] = useState<StageId | null>(null)
  const shown = picked ?? current
  const cities = cityOptions(market).length

  return (
    <View title="Areas" description={areasText.description(market)}>
      {isEmptyPlan(plan) && (
        <p className="-mb-4 border-l-2 border-control pl-3">
          {areasText.emptyHint}{' '}
          <a href="#/setup" className="rounded-control font-semibold underline underline-offset-3">
            Go to Setup
          </a>
        </p>
      )}
      {/* The map stands beside the decision and the list, so it is in view on arrival. */}
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] xl:grid-cols-[24rem_minmax(0,1fr)]">
        <div className="min-w-0 lg:col-start-2">
          <Decision onMoved={() => setPicked(null)} />
        </div>
        <div className="min-w-0 self-start lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <SegmentedControl
            label={areasText.mapControl}
            value={shown}
            onChange={(area) => setPicked(area === current ? null : area)}
            options={STAGE_IDS.map((id) => ({ value: id, label: areaName(market, id) }))}
          />
          <figure className="mt-3">
            <AreaMap
              plan={plan}
              area={shown}
              current={current}
              className="mx-auto h-auto max-h-[max(18rem,calc(100dvh-19rem))] w-full max-w-md lg:max-w-none"
            />
            <figcaption className="mt-3 text-small text-muted">
              <span className="block" aria-live="polite">
                {areasText.previewNote(market, shown, current)}
              </span>
              {mapNotes[market]}
            </figcaption>
          </figure>
          {cities > 0 && (
            <Disclosure
              // Opened when a choice is still waiting to be applied, so it is not forgotten out of sight.
              open={drafts.cities.get(market, plan.id, plan.startCities.join()) ? true : undefined}
              summary={`${setup.citiesTitle}: ${setup.citiesCount(plan.startCities.length, cities)}`}
              className="mt-3 [&>div]:pl-0 [&>div]:text-ink"
            >
              <p className="text-small text-muted">{setup.citiesGuidance}</p>
              <StartCities />
            </Disclosure>
          )}
        </div>
        <Section title={areasText.listTitle} className="lg:col-start-2">
          <ol className="border-b border-line">
            {STAGE_IDS.map((id) => (
              <AreaEntry key={id} area={id} />
            ))}
          </ol>
        </Section>
      </div>
      <CampaignNotes />
    </View>
  )
}
