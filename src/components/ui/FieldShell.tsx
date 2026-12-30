import { useId, type ReactNode } from 'react'
import { cx } from './cx'
import { WarnIcon } from './icons'

export interface FieldProps {
  /** Always shown. */
  label: ReactNode
  hint?: ReactNode
  error?: string | null
  className?: string
}

interface FieldControlProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
}

/** Label above, control, then the error and hint that describe it. */
export function FieldShell({
  label,
  hint,
  error,
  note,
  className,
  children,
}: FieldProps & { note?: string | null; children: (control: FieldControlProps) => ReactNode }) {
  const id = useId()
  const describedBy = cx(error && `${id}-error`, note && `${id}-note`, hint ? `${id}-hint` : null) || undefined
  return (
    <div className={cx('flex min-w-0 flex-col gap-1', className)}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-small font-semibold text-bad">
          <WarnIcon size={15} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
      <p id={`${id}-note`} aria-live="polite" className={note ? 'text-small text-ink' : 'sr-only'}>
        {note}
      </p>
      {hint && (
        <p id={`${id}-hint`} className="text-small text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
