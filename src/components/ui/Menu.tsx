import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from './Button'
import { cx } from './cx'
import { ChevronDownIcon } from './icons'

export interface MenuItem {
  label: string
  icon?: ReactNode
  onSelect: () => void
  danger?: boolean
}

interface MenuProps {
  label: string
  items: readonly MenuItem[]
  /** Which way the list opens. */
  side?: 'top' | 'bottom'
  className?: string
}

export function Menu({ label, items, side = 'bottom', className }: MenuProps) {
  const [open, setOpen] = useState<'first' | 'last' | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()

  const trigger = () => root.current!.querySelector('button')!
  const entries = () => [...list.current!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')]

  const close = () => {
    setOpen(null)
    trigger().focus()
  }

  useEffect(() => {
    if (!open) return
    entries().at(open === 'first' ? 0 : -1)?.focus()
    const outside = (event: PointerEvent) => {
      if (!root.current!.contains(event.target as Node)) setOpen(null)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        setOpen(event.key === 'ArrowDown' ? 'first' : 'last')
      }
      return
    }
    const all = entries()
    const at = all.indexOf(document.activeElement as HTMLButtonElement)
    const move: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }
    if (event.key in move) {
      event.preventDefault()
      all.at(move[event.key]! % all.length)!.focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close()
    } else if (event.key === 'Tab') {
      setOpen(null)
    }
  }

  return (
    <div ref={root} className={cx('relative', className)} onKeyDown={onKeyDown}>
      <Button
        aria-haspopup="menu"
        aria-expanded={open !== null}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(open ? null : 'first')}
        className="w-full justify-between"
      >
        {label}
        <ChevronDownIcon size={16} />
      </Button>
      {open && (
        <div
          ref={list}
          id={id}
          role="menu"
          aria-label={label}
          className={cx(
            'float-in absolute left-0 z-30 min-w-52 rounded-panel border border-line bg-raised p-1 shadow-float',
            side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1',
          )}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                close()
                item.onSelect()
              }}
              className={cx(
                'flex min-h-control w-full items-center gap-2.5 rounded-mark px-2.5 text-left whitespace-nowrap hover:bg-chrome focus-visible:bg-chrome focus-visible:-outline-offset-2',
                item.danger && 'text-bad',
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
