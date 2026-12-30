import { useId, type ReactNode } from 'react'
import { cx } from './cx'
import { CheckIcon } from './icons'

interface CheckboxProps {
  label: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  hint?: ReactNode
  className?: string
}

export function Checkbox({ label, checked, onChange, hint, className }: CheckboxProps) {
  const id = useId()
  return (
    <div className={cx('flex items-start gap-2.5', className)}>
      {/* The label around the box gives a larger target than the 18px drawn. */}
      <label className="relative mt-0.5 -mb-1 grid shrink-0 cursor-pointer place-items-start pointer-coarse:-mx-2 pointer-coarse:px-2 pointer-coarse:pb-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(event) => onChange(event.target.checked)}
          className="peer size-4.5 cursor-pointer appearance-none rounded-mark border border-control bg-raised checked:border-ink checked:bg-ink hover:border-ink"
        />
        <CheckIcon
          size={14}
          strokeWidth={3}
          className="pointer-events-none absolute top-0.5 left-0.5 hidden text-page peer-checked:block pointer-coarse:left-2.5"
        />
      </label>
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer font-semibold">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-small text-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  )
}
