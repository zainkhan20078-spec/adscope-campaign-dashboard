import { FieldShell, type FieldProps } from './FieldShell'
import { ChevronDownIcon } from './icons'

interface Option<T extends string> {
  value: T
  label: string
}

interface SelectFieldProps<T extends string> extends FieldProps {
  value: T
  onChange: (value: T) => void
  options: readonly Option<T>[]
}

export function SelectField<T extends string>({
  label,
  hint,
  error,
  className,
  value,
  onChange,
  options,
}: SelectFieldProps<T>) {
  return (
    <FieldShell label={label} hint={hint} error={error} className={className}>
      {(control) => (
        <div className="relative">
          <select
            {...control}
            value={value}
            onChange={(event) => onChange(event.target.value as T)}
            className="field h-control appearance-none pr-8"
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={16} className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted" />
        </div>
      )}
    </FieldShell>
  )
}
