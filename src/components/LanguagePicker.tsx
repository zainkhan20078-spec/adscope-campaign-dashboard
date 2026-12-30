import { calendarText } from '../content/calendar'
import { markets } from '../content/markets'
import { sampleFor } from '../domain/market'
import { usePlan } from '../state/PlanProvider'
import { SegmentedControl } from './ui'

/** Shown only where a market has more than one sample language. */
export function LanguagePicker() {
  const { plan, setLanguage } = usePlan()
  const { samples } = markets[plan.market]
  if (samples.length < 2) return null
  return (
    <div>
      <SegmentedControl
        label={calendarText.languageLabel}
        value={sampleFor(plan).locale}
        onChange={setLanguage}
        options={samples.map((sample) => ({ value: sample.locale, label: sample.name }))}
      />
      <p className="mt-1 measure text-small text-muted">{calendarText.languageHint}</p>
    </div>
  )
}
