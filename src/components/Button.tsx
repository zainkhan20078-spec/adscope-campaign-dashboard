import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border px-5 py-2 type-small font-semibold transition-colors'

const variants = {
  /** The one lime button on a view. */
  primary: 'border-lime bg-lime text-on-lime hover:border-on-lime',
  /** Works on page, surface and panel. */
  secondary: 'border-control bg-transparent text-inherit hover:border-current',
}

type Common = { variant?: keyof typeof variants; children: ReactNode }

type ButtonProps = Common &
  (
    | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
  )

export function Button({ variant = 'secondary', className = '', ...props }: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`
  if (props.href !== undefined) return <a {...props} className={classes} />
  return <button type="button" {...props} className={classes} />
}
