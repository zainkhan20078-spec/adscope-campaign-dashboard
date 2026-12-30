import { useEffect, useRef } from 'react'
import { Button } from './Button'
import { cx } from './cx'
import { IconButton } from './IconButton'
import { CloseIcon } from './icons'

interface ToastProps {
  /** null hides the message; the live region stays so that the next one is announced. */
  message: string | null
  actionLabel?: string
  onAction?: () => void
  onDismiss: () => void
  /** A new value moves focus to the action, so it is one key press away. */
  focusKey?: unknown
  /** `stacked` suits a narrow column: the action sits under the message. */
  layout: 'stacked' | 'bar'
}

/**
 * A message that takes its own room in the page, so it never covers anything, and stays until it is used
 * or dismissed: an offer to undo should not expire while it is being read.
 */
export function Toast({ message, actionLabel, onAction, onDismiss, focusKey, layout }: ToastProps) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (focusKey) root.current?.querySelector<HTMLButtonElement>('[data-undo]')?.focus()
  }, [focusKey])

  const stacked = layout === 'stacked'
  return (
    <div ref={root} role="status" className="print:hidden">
      {message !== null && (
        <div
          className={cx(
            'float-in flex flex-wrap items-center gap-x-2',
            stacked
              ? 'mb-3 rounded-panel border border-control bg-raised p-2'
              : 'border-b border-line bg-chrome py-1 pr-2 pl-4',
          )}
        >
          <p className={cx('min-w-0 flex-1 font-semibold', !stacked && 'basis-40')}>{message}</p>
          <IconButton label="Dismiss" icon={<CloseIcon />} onClick={onDismiss} className={stacked ? '' : 'order-last'} />
          {actionLabel && (
            <Button data-undo onClick={onAction} className={stacked ? 'w-full justify-center' : ''}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
