import type { IsoDate } from '../../domain/dates'
import type { WeeklyReport } from '../../domain/plan'

/** A week being edited. The date can be cleared while typing, or not yet be chosen. */
export type Draft = Omit<WeeklyReport, 'weekStart'> & { weekStart: IsoDate | null }

export interface Editing {
  draft: Draft
  /** As it was when opened, to tell whether anything would be lost or has changed elsewhere. */
  initial: Draft
  isNew: boolean
  /** The plan it was opened in. */
  planId: string
}

export const isDirty = ({ draft, initial }: Pick<Editing, 'draft' | 'initial'>) =>
  JSON.stringify(draft) !== JSON.stringify(initial)
