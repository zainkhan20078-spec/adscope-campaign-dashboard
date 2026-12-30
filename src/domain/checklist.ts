import type { IsoDate } from './dates.ts'
import { CHECKLIST_IDS, type ChecklistEntry, type Plan } from './plan.ts'

export type ItemState = 'done' | 'overdue' | 'open'

/** An item is overdue from the day after its due date. */
export const itemState = (entry: ChecklistEntry, today: IsoDate): ItemState =>
  entry.done ? 'done' : entry.due !== null && entry.due < today ? 'overdue' : 'open'

export function checklistProgress(checklist: Plan['checklist'], today: IsoDate) {
  const states = CHECKLIST_IDS.map((id) => itemState(checklist[id], today))
  return {
    total: states.length,
    done: states.filter((s) => s === 'done').length,
    overdue: states.filter((s) => s === 'overdue').length,
  }
}
