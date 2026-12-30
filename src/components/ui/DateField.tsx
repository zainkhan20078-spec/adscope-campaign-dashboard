import { useEffect, useId, useRef, useState } from 'react'
import {
  dateRange,
  EARLIEST_DATE,
  formatDate,
  isPlausibleDate,
  latestDate,
  localIsoDate,
  readDateEntry,
  type IsoDate,
} from '../../domain/dates'
import type { MarketId } from '../../content/markets/types'
import { markUnsaved } from '../../state/drafts'
import { deferSave } from '../../state/pending'
import { FieldShell, type FieldProps } from './FieldShell'
import { afterPress } from './press'

interface DateFieldProps extends FieldProps {
  value: IsoDate | null
  /** Sets how the date is written when it is said back. */
  market: MarketId
  onChange: (value: IsoDate | null) => void
  /** Moves the chosen day to the Monday of its week and says so. */
  snapToMonday?: boolean
  required?: boolean
}

export function DateField({ label, hint, error, className, value, market, onChange, snapToMonday, ...input }: DateFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const [moved, setMoved] = useState<IsoDate | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [seen, setSeen] = useState(value)
  const box = useRef<HTMLInputElement>(null)
  /** Typed and not yet saved. A ref, so that a save made late reads it as it is then. */
  const unread = useRef<string | null>(null)

  if (seen !== value) {
    setSeen(value)
    setDraft(null)
    unread.current = null
    setMoved(null)
    setProblem(draft === null ? null : 'This changed elsewhere while you were typing. The newer date is shown.')
  }

  const today = localIsoDate(new Date())
  const wrong = `Enter a date ${dateRange(today)}.`

  const commit = () => {
    const field = box.current
    const badInput = field?.validity.badInput ?? false
    const text = unread.current
    if (text === null && !badInput) return
    const entry = readDateEntry(text ?? '', { badInput, snap: Boolean(snapToMonday), today })
    if (entry.kind === 'refuse') {
      setProblem(entry.reason === 'partial' ? 'Enter a full date. Not saved.' : `${wrong} Not saved.`)
      return
    }
    unread.current = null
    setDraft(null)
    setProblem(null)
    setMoved(entry.value && entry.value !== text ? entry.value : null)
    setSeen(entry.value)
    if (entry.value !== value) onChange(entry.value)
  }

  const latest = useRef(commit)
  latest.current = commit

  const key = useId()
  useEffect(() => {
    markUnsaved(key, draft !== null)
    // Leaving the view or the country saves what is complete, even if the box was never left.
    const withdraw = draft === null ? null : deferSave(() => latest.current())
    return () => {
      markUnsaved(key, false)
      withdraw?.()
    }
  }, [key, draft])

  return (
    <FieldShell
      label={label}
      hint={hint}
      error={problem ?? (draft === null && value && !isPlausibleDate(value, today) ? wrong : error)}
      note={moved && `Moved to Monday ${formatDate(moved, market, 'long')}.`}
      className={className}
    >
      {(control) => (
        <input
          {...control}
          {...input}
          ref={box}
          type="date"
          min={EARLIEST_DATE}
          max={latestDate(today)}
          value={draft ?? value ?? ''}
          onChange={(event) => {
            const text = event.target.value
            unread.current = text
            setDraft(text)
            setMoved(null)
            // A day picked from the calendar is saved at once, unless it still has to be moved.
            if (text >= '1900' && !snapToMonday) commit()
          }}
          onBlur={() => afterPress(() => latest.current())}
          onKeyDown={(event) => event.key === 'Enter' && commit()}
          className="field h-control tabular-nums"
        />
      )}
    </FieldShell>
  )
}
