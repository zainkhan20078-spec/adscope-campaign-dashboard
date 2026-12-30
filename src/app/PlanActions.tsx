import { useRef, useState, type ReactNode } from 'react'
import { Button, ConfirmDialog, Dialog, DownloadIcon, ExampleIcon, ResetIcon, UploadIcon, type MenuItem } from '../components/ui'
import { markets } from '../content/markets'
import type { MarketId } from '../content/markets/types'
import { countryInSentence } from '../domain/market'
import { isEmptyPlan, type Plan } from '../domain/plan'
import { parsePlan, serialisePlan } from '../domain/validate'
import { downloadFile } from '../lib/download'
import { usePlan } from '../state/PlanProvider'
import { useToday } from '../state/useToday'

type Pending =
  | { kind: 'import'; plan: Plan; file: string }
  | { kind: 'error'; message: string }
  | { kind: 'example' }
  | { kind: 'reset' }
  | null

/** The plan menu's commands, with the dialogs they open. Render `elements` once. */
export function usePlanActions(): { items: MenuItem[]; elements: ReactNode } {
  const { plan, planFor, replacePlan, loadExample, reset } = usePlan()
  const today = useToday()
  const [pending, setPending] = useState<Pending>(null)
  const picker = useRef<HTMLInputElement>(null)
  const close = () => setPending(null)

  const read = async (file: File) => {
    let text: string
    try {
      text = await file.text()
    } catch {
      setPending({ kind: 'error', message: 'The file could not be opened.' })
      return
    }
    const parsed = parsePlan(text, { today })
    setPending(
      parsed.ok ? { kind: 'import', plan: parsed.plan, file: file.name } : { kind: 'error', message: parsed.error },
    )
  }

  /** "the Spain plan", "the United States plan". */
  const planName = (market: MarketId) => `the ${markets[market].country} plan`
  const replacing = (market: MarketId) =>
    isEmptyPlan(planFor(market))
      ? ''
      : ` ${planName(market).replace(/^t/, 'T')} saved in this browser will be replaced. Export it first if you want to keep a copy.`
  const incoming = pending?.kind === 'import' ? pending.plan : null
  const elsewhere = incoming !== null && incoming.market !== plan.market

  const items: MenuItem[] = [
    {
      label: 'Export plan',
      icon: <DownloadIcon />,
      onSelect: () => downloadFile(`catchment-plan-${plan.market}-${today}.json`, serialisePlan(plan), 'application/json'),
    },
    { label: 'Import plan', icon: <UploadIcon />, onSelect: () => picker.current!.click() },
    { label: 'Load example data', icon: <ExampleIcon />, onSelect: () => setPending({ kind: 'example' }) },
    { label: 'Reset plan', icon: <ResetIcon />, danger: true, onSelect: () => setPending({ kind: 'reset' }) },
  ]

  const weeks = pending?.kind === 'import' ? pending.plan.reports.length : 0

  return {
    items,
    elements: (
      <>
        <input
          ref={picker}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            // Cleared so that choosing the same file again is noticed.
            event.target.value = ''
            if (file) void read(file)
          }}
        />
        <ConfirmDialog
          open={pending?.kind === 'import'}
          onClose={close}
          onConfirm={() => pending?.kind === 'import' && replacePlan(pending.plan, 'Plan imported')}
          title={elsewhere ? 'This plan is for another country' : 'Import this plan?'}
          confirmLabel={elsewhere ? `Switch to ${countryInSentence(incoming.market)} and import` : 'Import plan'}
        >
          {pending?.kind === 'import' &&
            `${pending.file} holds ${pending.plan.business.name || 'an unnamed business'} with ${weeks} weekly ${weeks === 1 ? 'report' : 'reports'}.${
              elsewhere
                ? ` It is a plan for ${countryInSentence(pending.plan.market)}, in ${markets[pending.plan.market].currencyName}, and you are looking at ${planName(plan.market)}. Importing switches to ${countryInSentence(pending.plan.market)}; ${planName(plan.market)} stays as it is.`
                : ''
            }${replacing(pending.plan.market)}`}
        </ConfirmDialog>
        <Dialog
          open={pending?.kind === 'error'}
          onClose={close}
          title="That file was not imported"
          actions={
            <Button variant="primary" onClick={close}>
              Close
            </Button>
          }
        >
          <p>{pending?.kind === 'error' && pending.message}</p>
          <p className="mt-2 text-muted">Your plan has not changed.</p>
        </Dialog>
        <ConfirmDialog
          open={pending?.kind === 'example'}
          onClose={close}
          onConfirm={() => loadExample()}
          title="Load example data?"
          confirmLabel="Load example"
        >
          {`Fills ${planName(plan.market)} with three weeks for a fictional business, ${markets[plan.market].example.business.name}.${replacing(plan.market)}`}
        </ConfirmDialog>
        <ConfirmDialog
          open={pending?.kind === 'reset'}
          onClose={close}
          onConfirm={() => reset()}
          title={`Reset ${planName(plan.market)}?`}
          confirmLabel="Reset plan"
          danger
        >
          This clears every entry and weekly report in your {markets[plan.market].country} plan in this browser. Plans for
          other countries are not affected.
        </ConfirmDialog>
      </>
    ),
  }
}
