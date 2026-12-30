import { useEffect, type RefObject } from 'react'

type Reason = 'escape' | 'outside' | 'resize'

/** Closes an open disclosure on Escape, outside press, or when the rail takes over. */
export function useDismiss(
  open: boolean,
  container: RefObject<HTMLElement | null>,
  onDismiss: (reason: Reason) => void,
) {
  useEffect(() => {
    if (!open) return
    const wide = window.matchMedia('(min-width: 75rem)')
    const key = (event: KeyboardEvent) => event.key === 'Escape' && onDismiss('escape')
    const press = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) onDismiss('outside')
    }
    const resize = () => wide.matches && onDismiss('resize')

    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', press)
    wide.addEventListener('change', resize)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', press)
      wide.removeEventListener('change', resize)
    }
  }, [open, container, onDismiss])
}
