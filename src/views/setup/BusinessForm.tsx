import { LaunchDateField } from '../../components/LaunchDateField'
import { TextField } from '../../components/ui'
import { Section } from '../../components/View'
import { setup } from '../../content/setup'
import { addDays, formatDate } from '../../domain/dates'
import { PLAN_DAYS } from '../../domain/metrics'
import { usePlan } from '../../state/PlanProvider'

export function BusinessForm() {
  const { plan, updateBusiness } = usePlan()
  const { business, launchDate } = plan
  const { fields } = setup

  return (
    <Section title={setup.businessTitle} description={setup.businessGuidance}>
      <div className="grid items-start gap-x-4 gap-y-4 sm:grid-cols-2">
        <TextField label={fields.name} value={business.name} onChange={(name) => updateBusiness({ name })} />
        <TextField
          label={fields.serviceArea}
          value={business.serviceArea}
          onChange={(serviceArea) => updateBusiness({ serviceArea })}
        />
        <TextField
          label={fields.offer}
          rows={2}
          value={business.offer}
          onChange={(offer) => updateBusiness({ offer })}
          className="sm:col-span-2"
        />
        <TextField
          label={fields.qualifiedLead}
          rows={2}
          hint={setup.leadGuidance}
          value={business.qualifiedLead}
          onChange={(qualifiedLead) => updateBusiness({ qualifiedLead })}
          className="sm:col-span-2"
        />
        <LaunchDateField
          label={fields.launchDate}
          hint={
            <>
              {launchDate && (
                <span className="block text-ink">
                  28 days, {formatDate(launchDate, plan.market, 'weekday')} to{' '}
                  {formatDate(addDays(launchDate, PLAN_DAYS - 1), plan.market, 'weekday')}.
                </span>
              )}
              {setup.launchGuidance}
            </>
          }
          className="sm:col-span-2 sm:max-w-sm"
        />
      </div>
    </Section>
  )
}
