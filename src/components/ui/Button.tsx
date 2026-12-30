import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'

type ButtonVariant = 'primary' | 'secondary' | 'danger'

const base =
  'inline-flex min-h-control items-center justify-center gap-2 rounded-control border px-3.5 py-1 font-semibold whitespace-nowrap disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'border-ink bg-ink text-page hover:not-disabled:opacity-85',
  secondary: 'border-control bg-raised text-ink hover:not-disabled:border-ink hover:not-disabled:bg-chrome',
  danger: 'border-bad bg-raised text-bad hover:not-disabled:bg-chrome',
}

const buttonClass = (variant: ButtonVariant = 'secondary', className?: string) =>
  cx(base, variants[variant], className)

type Common = { variant?: ButtonVariant; icon?: ReactNode; children: ReactNode; className?: string }

type ButtonProps = Common &
  (
    | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
    | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  )

/** A link when given `href`, otherwise a button that does not submit unless `type="submit"`. */
export function Button({ variant, icon, children, className, ...props }: ButtonProps) {
  const classes = buttonClass(variant, className)
  const content = (
    <>
      {icon}
      {children}
    </>
  )
  return props.href !== undefined ? (
    <a {...props} className={classes}>
      {content}
    </a>
  ) : (
    <button type="button" {...(props as ButtonHTMLAttributes<HTMLButtonElement>)} className={classes}>
      {content}
    </button>
  )
}
