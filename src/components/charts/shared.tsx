import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Disclosure } from '../ui/Disclosure'

export function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry!.contentRect.width)))
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/** Up to five evenly spaced axis values from 0 that cover `max`. */
export function ticks(max: number): number[] {
  if (!(max > 0)) return [0, 1]
  const rough = max / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= rough)! * power
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => Math.round(i * step * 100) / 100)
}

/** One tab stop for a set of marks: arrows, Home and End move between them. */
export function useMarks(count: number) {
  const [focused, setFocused] = useState(count - 1)
  const [hovered, setHovered] = useState<number | null>(null)
  const [hasFocus, setHasFocus] = useState(false)
  const stop = Math.min(Math.max(focused, 0), count - 1)

  const props = (index: number) => ({
    tabIndex: index === stop ? 0 : -1,
    onPointerEnter: () => setHovered(index),
    onPointerLeave: () => setHovered(null),
    onFocus: () => {
      setFocused(index)
      setHasFocus(true)
    },
    onBlur: () => setHasFocus(false),
    onKeyDown: (event: KeyboardEvent<SVGElement>) => {
      const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 }[event.key]
      if (next === undefined) return
      event.preventDefault()
      const marks = event.currentTarget.parentElement!.querySelectorAll<SVGElement>('[data-mark]')
      marks[Math.min(Math.max(next, 0), count - 1)]?.focus()
    },
    'data-mark': true,
  })

  return { active: hovered ?? (hasFocus ? stop : null), props }
}

export function LegendKey({ kind, children }: { kind: 'line' | 'pace' | 'limit'; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width="18" height="10" aria-hidden="true">
        {kind === 'line' && <path d="M0 5h18" className="stroke-data" strokeWidth="2.5" />}
        {kind === 'pace' && <path d="M0 5h18" className="stroke-control" strokeWidth="1" />}
        {kind === 'limit' && <path d="M0 5h18" className="stroke-ink" strokeWidth="1.5" strokeDasharray="5 3" />}
      </svg>
      {children}
    </span>
  )
}

export function AsTable({ children }: { children: ReactNode }) {
  return (
    <Disclosure summary="Show as table" className="mt-1 text-small [&>div]:max-w-none [&>div]:pl-0 [&>div]:text-ink">
      {children}
    </Disclosure>
  )
}
