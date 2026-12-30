import { Checkbox, DateField, Status, TextField, type Tone } from '../../components/ui'
import { checklistItems, setup } from '../../content/setup'
import type { ItemState } from '../../domain/checklist'
import type { ChecklistId } from '../../domain/plan'
import { usePlan } from '../../state/PlanProvider'

export const columns = 'xl:grid xl:grid-cols-[minmax(0,1fr)_11rem_11rem_6.5rem] xl:gap-x-4'

const tones: Record<ItemState, Tone> = { done: 'good', overdue: 'bad', open: 'neutral' }

/** The column headings label the fields on wide screens. */
const headed = 'xl:[&>label]:sr-only'

export function PrerequisiteRow({ id, state }: { id: ChecklistId; state: ItemState }) {
  const { plan, updateChecklist } = usePlan()
  const entry = plan.checklist[id]
  const { title, detail } = checklistItems[id]
  const named = (column: string) => (
    <>
      {column}
      <span className="sr-only">: {title}</span>
    </>
  )

  return (
    <li className={`flex flex-col gap-3 px-3 py-3 ${columns} xl:items-start`}>
      <Checkbox
        label={title}
        checked={entry.done}
        onChange={(done) => updateChecklist(id, { done })}
        hint={
          <>
            {detail}
            {id === 'access' && <span className="block">{setup.accessGuidance}</span>}
          </>
        }
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-3 pl-7 sm:max-w-md xl:contents">
        <TextField
          label={named(setup.columns.owner)}
          value={entry.owner}
          maxLength={80}
          onChange={(owner) => updateChecklist(id, { owner })}
          className={headed}
        />
        <DateField
          market={plan.market}
          label={named(setup.columns.due)}
          value={entry.due}
          onChange={(due) => updateChecklist(id, { due })}
          className={headed}
        />
      </div>
      <Status tone={tones[state]} className="pl-7 xl:mt-2 xl:pl-0">
        {setup.states[state]}
      </Status>
    </li>
  )
}
