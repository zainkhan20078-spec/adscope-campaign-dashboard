import { useState } from 'react'
import { SegmentedControl, Status } from '../../components/ui'
import { Section } from '../../components/View'
import { setup } from '../../content/setup'
import { checklistProgress, itemState } from '../../domain/checklist'
import { CHECKLIST_IDS, type ChecklistId } from '../../domain/plan'
import { usePlan } from '../../state/PlanProvider'
import { useToday } from '../../state/useToday'
import { columns, PrerequisiteRow } from './PrerequisiteRow'

type Filter = keyof typeof setup.filters

export function Prerequisites() {
  const { plan } = usePlan()
  const today = useToday()
  const [filter, setFilter] = useState<Filter>('all')
  // Rows outstanding when the filter was chosen stay put, so ticking one does not take focus with it.
  const [held, setHeld] = useState<ReadonlySet<ChecklistId>>(new Set())
  const { done, total, overdue } = checklistProgress(plan.checklist, today)

  const choose = (next: Filter) => {
    setFilter(next)
    setHeld(new Set(CHECKLIST_IDS.filter((id) => !plan.checklist[id].done)))
  }

  const shown = CHECKLIST_IDS.filter((id) => filter === 'all' || !plan.checklist[id].done || held.has(id))

  return (
    <Section title={setup.prerequisitesTitle} description={setup.checklistNote}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p role="status" className="flex flex-wrap items-baseline gap-x-4">
            <span className="text-section font-semibold tabular-nums">
              {done} of {total} done
            </span>
            {overdue > 0 && <Status tone="bad">{overdue} overdue</Status>}
          </p>
          <div aria-hidden="true" className="mt-1.5 flex w-64 max-w-full gap-0.5">
            {CHECKLIST_IDS.map((id, index) => (
              <span key={id} className={`h-1.5 flex-1 rounded-mark ${index < done ? 'bg-ink' : 'bg-line'}`} />
            ))}
          </div>
        </div>
        <SegmentedControl
          label={setup.filterLabel}
          value={filter}
          onChange={choose}
          options={[
            { value: 'all', label: `${setup.filters.all} (${total})` },
            { value: 'outstanding', label: `${setup.filters.outstanding} (${total - done})` },
          ]}
        />
      </div>

      <div className="overflow-hidden rounded-panel border border-line">
        <div aria-hidden="true" className={`hidden bg-chrome px-3 py-2 text-small font-semibold ${columns}`}>
          <span className="pl-7">{setup.columns.item}</span>
          <span>{setup.columns.owner}</span>
          <span>{setup.columns.due}</span>
          <span>{setup.columns.status}</span>
        </div>
        {shown.length === 0 ? (
          <p className="px-3 py-4 text-muted">{setup.allDone}</p>
        ) : (
          <ul className="divide-y divide-line xl:border-t xl:border-line">
            {shown.map((id) => (
              <PrerequisiteRow key={id} id={id} state={itemState(plan.checklist[id], today)} />
            ))}
          </ul>
        )}
      </div>
    </Section>
  )
}
