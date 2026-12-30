import { useEffect, useId, useRef, useState } from 'react'
import { markUnsaved } from '../../state/drafts'
import { deferSave } from '../../state/pending'
import { markets } from '../../content/markets'
import type { MarketId } from '../../content/markets/types'
import { parseNumberInput, readingNote, symbolAfter, toInputText, type NumberKind } from '../../domain/format'
import { cx } from './cx'
import { FieldShell, type FieldProps } from './FieldShell'
import { afterPress } from './press'

interface NumberFieldProps extends FieldProps {
  value: number | null
  onChange: (value: number | null) => void
  /** Decides which marks group thousands and which mark decimals. */
  market: MarketId
  /** `money` shows the currency symbol and allows two places; `integer` refuses decimals. */
  kind?: NumberKind
  min?: number
  max?: number
  placeholder?: string
  /** Text after the box, for example "%". */
  suffix?: string
}

/**
 * Keeps what was typed and reads it on leaving the field or pressing Enter. Text that cannot be read
 * stays in the box with an explanation, and the stored value is left as it was.
 */
export function NumberField({
  label,
  hint,
  error,
  className,
  value,
  onChange,
  kind = 'decimal',
  market,
  min,
  max,
  suffix,
  ...input
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [seen, setSeen] = useState(value)
  // How the last entry was understood, when it held separators.
  const [read, setRead] = useState<string | null>(null)
  /** Typed and not yet read. A ref, so that a save made late reads it as it is then. */
  const unread = useRef<string | null>(null)

  // A value changed from outside (undo, import, another tab) replaces what was being typed, and says so.
  if (seen !== value) {
    setSeen(value)
    setDraft(null)
    unread.current = null
    setRead(null)
    setProblem(draft === null ? null : 'This changed elsewhere while you were typing. The newer value is shown.')
  }

  const commit = () => {
    const text = unread.current
    if (text === null) return
    const parsed = parseNumberInput(text, kind, market, { min, max })
    if (!parsed.ok) {
      setProblem(`${parsed.error} Not saved.`)
      return
    }
    unread.current = null
    setProblem(null)
    setDraft(null)
    setRead(readingNote(text, kind, market))
    if (parsed.value !== value) {
      setSeen(parsed.value)
      onChange(parsed.value)
    }
  }

  const latest = useRef(commit)
  latest.current = commit

  const key = useId()
  useEffect(() => {
    markUnsaved(key, draft !== null)
    // Leaving the view or the country reads the box, even if it was never left.
    const withdraw = draft === null ? null : deferSave(() => latest.current())
    return () => {
      markUnsaved(key, false)
      withdraw?.()
    }
  }, [key, draft])

  const symbol = kind === 'money' ? markets[market].currencyLabel : null
  const after = symbolAfter(market)
  const adornment = symbol && (
    <span aria-hidden="true" className={cx('pointer-events-none absolute inset-y-0 flex items-center text-muted', after ? 'right-2.5' : 'left-2.5')}>
      {symbol}
    </span>
  )

  return (
    <FieldShell label={label} hint={hint} error={problem ?? error} note={read} className={className}>
      {(control) => (
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            {adornment}
            <input
              {...control}
              {...input}
              inputMode={kind === 'integer' ? 'numeric' : 'decimal'}
              autoComplete="off"
              value={draft ?? toInputText(value, kind, market)}
              onChange={(event) => {
                unread.current = event.target.value
                setDraft(event.target.value)
                setProblem(null)
                setRead(null)
              }}
              onBlur={() => afterPress(() => latest.current())}
              onKeyDown={(event) => event.key === 'Enter' && commit()}
              className={cx('field h-control tabular-nums', symbol && (after ? 'pr-7' : symbol.length > 1 ? 'pl-11' : 'pl-6'))}
            />
          </div>
          {symbol && <span className="sr-only">{markets[market].currencyName}</span>}
          {suffix && <span className="text-muted">{suffix}</span>}
        </div>
      )}
    </FieldShell>
  )
}
