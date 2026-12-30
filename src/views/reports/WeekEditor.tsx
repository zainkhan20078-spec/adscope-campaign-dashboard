import { useEffect, useRef, useState } from 'react'
import { Button, Checkbox, ConfirmDialog, DateField, Dialog, NumberField, SelectField, Status, TextField } from '../../components/ui'
import { fieldGroups, fieldLabels, noteLabels, reportsText } from '../../content/reports'
import { weekConflict, type WeekConflict } from '../../domain/conflict'
import { formatDate, isPlausibleDate } from '../../domain/dates'
import { clashingReport, COUNT_FIELDS, STAGE_IDS, type StageId, type WeeklyReport } from '../../domain/plan'
import { stageArea } from '../../domain/market'
import { missingForComplete, nextUnreportedWeek, sanityWarnings } from '../../domain/weekly'
import { drafts } from '../../state/drafts'
import { usePlan } from '../../state/PlanProvider'
import { useToday } from '../../state/useToday'
import { ConflictDialog } from './ConflictDialog'
import { isDirty, type Draft, type Editing } from './draft'

interface Props {
  editing: Editing
  onClose: () => void
  onSaved: (id: string) => void
  onDelete: (report: WeeklyReport) => void
  onOpen: (report: WeeklyReport) => void
}

const counts: readonly string[] = COUNT_FIELDS

export function WeekEditor({ editing, onClose, onSaved, onDelete, onOpen }: Props) {
  const { plan, saveReport, readPlan } = usePlan()
  const today = useToday()
  const { initial, isNew, planId } = editing
  const [draft, setDraft] = useState(editing.draft)
  // Kept beside the state so that a field read as the view is leaving still reaches the stored draft.
  const current = useRef(editing.draft)
  const [typed, setTyped] = useState(false)
  const [tried, setTried] = useState(false)
  const [discard, setDiscard] = useState(false)
  const [switching, setSwitching] = useState<WeeklyReport | null>(null)
  const [conflict, setConflict] = useState<WeekConflict | null>(null)
  const weekChosen = useRef(!isNew)
  const form = useRef<HTMLDivElement>(null)

  const dirty = typed || isDirty({ draft, initial })
  const stash = () => {
    if (isDirty({ draft: current.current, initial })) drafts.set(plan.market, planId, { ...editing, draft: current.current })
    else drafts.clear(plan.market)
  }
  const set = (patch: Partial<Draft>) => {
    current.current = { ...current.current, ...patch }
    setDraft(current.current)
    stash()
  }

  // Re-stored after a change from another tab, so the work is still there after Back.
  useEffect(stash, [plan])
  useEffect(() => {
    drafts.setEditing(true)
    return () => drafts.setEditing(false)
  }, [])

  const leave = () => {
    drafts.clear(plan.market)
    onClose()
  }
  const close = () => (dirty ? setDiscard(true) : leave())

  const chooseArea = (area: StageId) =>
    set(weekChosen.current ? { area } : { area, weekStart: nextUnreportedWeek(plan, area, today) })

  const clash = draft.weekStart ? clashingReport(plan.reports, { ...draft, weekStart: draft.weekStart }) : undefined
  const missing = draft.complete ? missingForComplete(draft) : []
  const warnings = sanityWarnings(draft, { today, launchDate: plan.launchDate, dailyCap: plan.budget.dailyCap })

  const weekError = !draft.weekStart
    ? tried
      ? 'Choose the week these figures cover.'
      : null
    : clash
      ? `${stageArea(plan.market, clash.area).name} already has a record for the week of ${formatDate(clash.weekStart, plan.market)}. Choose another week or area, or edit that record.`
      : null

  /** `opened` is the record the reader has last seen; `asNew` puts back one they chose to keep. */
  const save = (opened: Draft = initial, asNew = isNew) => {
    setTried(true)
    const values = current.current
    const problem = () => form.current!.querySelector<HTMLElement>('[aria-invalid="true"]')
    // Text a box could not read has not reached the draft, so it must not be silently dropped.
    if (problem()) return problem()!.focus()

    const latest = readPlan()
    const { weekStart } = values
    const blocked =
      !weekStart ||
      !isPlausibleDate(weekStart, today) ||
      clashingReport(latest.reports, { ...values, weekStart }) ||
      (values.complete && missingForComplete(values).length > 0)
    if (blocked) {
      requestAnimationFrame(() => problem()?.focus())
      return
    }
    const mine = { ...values, weekStart }
    const found = weekConflict(
      { planId, opened: { ...opened, weekStart: opened.weekStart ?? weekStart }, mine, isNew: asNew },
      latest,
    )
    if (found) return setConflict(found)
    if (saveReport(mine)) {
      drafts.clear(plan.market)
      onSaved(mine.id)
    }
  }

  const keepMine = () => {
    const found = conflict!
    setConflict(null)
    if (found.kind === 'changed') {
      set(found.merged)
      save(found.current)
    } else save(initial, true)
  }

  const unreadable = tried && !weekError && !missing.length

  return (
    <>
      <Dialog
        open
        onClose={close}
        title={isNew ? 'Add a week' : `Edit week of ${initial.weekStart ? formatDate(initial.weekStart, plan.market) : ''}`}
        size="wide"
        actions={
          <>
            {!isNew && (
              <Button
                variant="danger"
                className="mr-auto"
                  onClick={() => onDelete(initial as WeeklyReport)}
              >
                Delete week
              </Button>
            )}
            <Button onClick={close}>Cancel</Button>
            <Button variant="primary" onClick={() => save()}>
              Save week
            </Button>
          </>
        }
      >
        <div ref={form} onInput={() => setTyped(true)} className="flex flex-col gap-5">
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <DateField
              label="Week starting"
              market={plan.market}
              value={draft.weekStart}
              onChange={(weekStart) => {
                weekChosen.current = true
                set({ weekStart })
              }}
              snapToMonday
              required
              error={weekError}
              hint={draft.weekStart || weekChosen.current ? "A Monday. Another day moves to that week's Monday." : reportsText.noProposal}
            />
            <SelectField
              label="Area"
              value={draft.area}
              onChange={chooseArea}
              options={STAGE_IDS.map((id) => ({ value: id, label: stageArea(plan.market, id).name }))}
              hint={reportsText.areaHint}
            />
          </div>
          {clash && (
            <Button className="self-start" onClick={() => (dirty ? setSwitching(clash) : onOpen(clash))}>
              Edit that record instead
            </Button>
          )}
          <p className="border-y border-line py-2 font-semibold">{reportsText.blankGuidance}</p>
          {fieldGroups.map((group) => (
            <fieldset key={group.title} className="min-w-0">
              <legend className="mb-2 text-section font-semibold">{group.title}</legend>
              <div className="grid grid-cols-2 items-start gap-x-4 gap-y-3 sm:grid-cols-4">
                {group.fields.map((field) => (
                  <NumberField
                    key={field}
                    label={fieldLabels[field]}
                    value={draft[field]}
                    onChange={(value) => set({ [field]: value })}
                    kind={counts.includes(field) ? 'integer' : 'money'}
                    market={plan.market}
                    placeholder="Blank"
                    error={(missing as readonly string[]).includes(field) ? 'Needed to mark complete.' : null}
                  />
                ))}
              </div>
              {group.title === 'Sales' && (
                <p className="mt-2 text-small text-muted">
                  {reportsText.revenueGuidance} {reportsText.attributionGuidance}
                </p>
              )}
            </fieldset>
          ))}
          <div aria-live="polite">
            {warnings.length > 0 && (
              <div className="border-l-2 border-warn pl-3">
                <Status tone="warn">Check before saving. You can still save.</Status>
                <ul className="mt-1 list-disc pl-5">
                  {warnings.map((w) => (
                    <li key={w.id}>{w.text}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <fieldset className="flex min-w-0 flex-col gap-3">
            <legend className="mb-1 text-section font-semibold">Notes</legend>
            <p className="text-muted">{reportsText.summaryGuidance}</p>
            {(Object.keys(noteLabels) as (keyof typeof noteLabels)[]).map((key) => (
              <TextField
                key={key}
                label={noteLabels[key]}
                rows={2}
                value={draft.notes[key]}
                onChange={(text) => set({ notes: { ...draft.notes, [key]: text } })}
              />
            ))}
          </fieldset>
          <Checkbox
            label="This week is complete"
            checked={draft.complete}
            onChange={(complete) => set({ complete })}
            hint={reportsText.completeHint}
          />
          <div aria-live="assertive">
            {tried && (weekError || missing.length > 0) && (
              <Status tone="bad">
                Not saved.{' '}
                {weekError
                  ? 'Fix the week or area at the top.'
                  : `Enter ${missing.map((f) => fieldLabels[f].toLowerCase()).join(' and ')}, or clear “This week is complete”.`}
              </Status>
            )}
            {unreadable && form.current?.querySelector('[aria-invalid="true"]') && (
              <Status tone="bad">Not saved. Fix the field marked above.</Status>
            )}
          </div>
        </div>
      </Dialog>
      <ConfirmDialog
        open={discard}
        onClose={() => setDiscard(false)}
        onConfirm={leave}
        title="Discard changes?"
        confirmLabel="Discard"
        danger
      >
        What you entered for this week has not been saved.
      </ConfirmDialog>
      <ConfirmDialog
        open={switching !== null}
        onClose={() => setSwitching(null)}
        onConfirm={() => {
          drafts.clear(plan.market)
          onOpen(switching!)
        }}
        title="Discard what you entered?"
        confirmLabel="Discard and edit that record"
        danger
      >
        Opening the other record drops what you typed here.
      </ConfirmDialog>
      {conflict && <ConflictDialog conflict={conflict} onCancel={() => setConflict(null)} onKeep={keepMine} onOther={leave} />}
    </>
  )
}
