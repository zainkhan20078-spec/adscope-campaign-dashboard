import { StartCities } from '../components/StartCities'
import { Section, View } from '../components/View'
import { setup } from '../content/setup'
import { cityOptions } from '../domain/market'
import { usePlan } from '../state/PlanProvider'
import { BusinessForm } from './setup/BusinessForm'
import { LegalNotes } from './setup/LegalNotes'
import { Prerequisites } from './setup/Prerequisites'
import { Supply } from './setup/Supply'

export function Setup() {
  const { plan } = usePlan()
  return (
    <View title="Setup" description={setup.description}>
      {/* One width for the form, the checklist and the list, so their edges line up. */}
      <div className="flex max-w-4xl flex-col gap-10">
        <BusinessForm />
        {cityOptions(plan.market).length > 0 && (
          <Section title={setup.citiesTitle} description={setup.citiesGuidance}>
            <StartCities />
          </Section>
        )}
        <Prerequisites />
        <LegalNotes />
        <Supply />
      </div>
    </View>
  )
}
