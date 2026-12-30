import { useId, type ReactNode } from 'react'
import { cx } from './cx'

interface SegmentedControlProps<T extends string> {
  label: ReactNode
  value: T
  onChange: (value: T) => void
  options: readonly { value: T; label: string }[]
  className?: string
}

/** A radio group drawn as joined buttons, so arrow keys work as in any radio group. */
export function SegmentedControl<T extends string>({ label, value, onChange, options, className }: SegmentedControlProps<T>) {
  const name = useId()
  return (
    <fieldset className={cx('min-w-0', className)}>
      <legend className="mb-1 font-semibold">{label}</legend>
      <div className="inline-flex max-w-full flex-wrap gap-0.5 rounded-control border border-control bg-chrome p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="relative flex min-h-7.5 cursor-pointer items-center rounded-mark border border-transparent px-3 text-muted select-none hover:text-ink has-checked:border-control has-checked:bg-raised has-checked:font-semibold has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-accent pointer-coarse:min-h-9.5"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="absolute inset-0 cursor-pointer appearance-none focus-visible:outline-none"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
