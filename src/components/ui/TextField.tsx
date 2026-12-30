import type { InputHTMLAttributes } from 'react'
import { FieldShell, type FieldProps } from './FieldShell'

interface TextFieldProps
  extends FieldProps,
    Pick<InputHTMLAttributes<HTMLInputElement>, 'placeholder' | 'required' | 'maxLength' | 'autoComplete' | 'name' | 'lang'> {
  value: string
  onChange: (value: string) => void
  /** Renders a textarea with this many rows. */
  rows?: number
}

/** Reports every keystroke. */
export function TextField({
  label,
  hint,
  error,
  className,
  value,
  onChange,
  rows,
  maxLength = 2000,
  autoComplete = 'off',
  ...input
}: TextFieldProps) {
  return (
    <FieldShell label={label} hint={hint} error={error} className={className}>
      {(control) =>
        rows ? (
          <textarea
            {...control}
            {...input}
            rows={rows}
            maxLength={maxLength}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="field resize-y py-1.5"
          />
        ) : (
          <input
            {...control}
            {...input}
            maxLength={maxLength}
            autoComplete={autoComplete}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="field h-control"
          />
        )
      }
    </FieldShell>
  )
}
