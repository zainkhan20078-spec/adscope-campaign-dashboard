import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Spoken name and tooltip. */
  label: string
  icon: ReactNode
}

export function IconButton({ label, icon, className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cx(
        'inline-grid size-control shrink-0 place-items-center rounded-control text-muted hover:not-disabled:bg-chrome hover:not-disabled:text-ink disabled:opacity-40',
        className,
      )}
    >
      {icon}
    </button>
  )
}
