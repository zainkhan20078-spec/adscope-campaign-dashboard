import { COUNT_FIELDS, MONEY_FIELDS, type Plan, type ReportNotes, type WeeklyReport } from './plan.ts'

const PLAIN = ['weekStart', 'area', 'complete', ...MONEY_FIELDS, ...COUNT_FIELDS] as const
const NOTES = ['observations', 'nextActions', 'decision'] as const

export type ReportKey = (typeof PLAIN)[number] | keyof ReportNotes

const isNote = (key: ReportKey): key is keyof ReportNotes => (NOTES as readonly string[]).includes(key)

const read = (report: WeeklyReport, key: ReportKey) => (isNote(key) ? report.notes[key] : report[key])

const differences = (a: WeeklyReport, b: WeeklyReport): ReportKey[] =>
  [...PLAIN, ...NOTES].filter((key) => read(a, key) !== read(b, key))

/** What the week editor held when it opened, and what it is about to save. */
export interface EditSession {
  /** `plan.id` at the time of opening. */
  planId: string
  /** The record as stored then. */
  opened: WeeklyReport
  mine: WeeklyReport
  isNew: boolean
}

export type WeekConflict =
  | { kind: 'replaced' }
  | { kind: 'deleted' }
  | {
      kind: 'changed'
      current: WeeklyReport
      /** Fields changed elsewhere since the editor opened. */
      theirs: ReportKey[]
      /** Fields changed in this editor. */
      mine: ReportKey[]
      /** The newer record with only this editor's changes laid over it. */
      merged: WeeklyReport
    }

/** Whether saving would lose or revive something changed since the editor opened. */
export function weekConflict({ planId, opened, mine, isNew }: EditSession, plan: Plan): WeekConflict | null {
  if (plan.id !== planId) return { kind: 'replaced' }
  if (isNew) return null
  const current = plan.reports.find((r) => r.id === opened.id)
  if (!current) return { kind: 'deleted' }

  const theirs = differences(opened, current)
  if (!theirs.length || !differences(current, mine).length) return null

  const edited = differences(opened, mine)
  const merged: WeeklyReport = { ...current, notes: { ...current.notes } }
  for (const key of edited) {
    if (isNote(key)) merged.notes[key] = mine.notes[key]
    else Object.assign(merged, { [key]: mine[key] })
  }
  return { kind: 'changed', current, theirs, mine: edited, merged }
}
