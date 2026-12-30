import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from './Button'
import { cx } from './cx'
import { IconButton } from './IconButton'
import { CloseIcon } from './icons'

/** Keeps a native modal dialog in step with `open` and hands focus back to whatever opened it. */
export function useModal(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    dialog.showModal()
    // React's autoFocus runs before the dialog is shown, so the starting point is chosen here.
    const start =
      dialog.querySelector<HTMLElement>('[data-autofocus]') ??
      dialog.querySelector<HTMLElement>('input:not([type="hidden"]), select, textarea')
    start?.focus()
    return () => {
      dialog.close()
      if (opener?.isConnected) opener.focus()
    }
  }, [open])
  return ref
}

interface DialogProps {
  open: boolean
  /** Called for Escape and the close button. */
  onClose: () => void
  title: string
  children?: ReactNode
  /** Buttons, the main one last. */
  actions?: ReactNode
  /** `wide` suits forms in two columns. */
  size?: 'narrow' | 'wide'
}

export function Dialog({ open, onClose, title, children, actions, size = 'narrow' }: DialogProps) {
  const ref = useModal(open)
  const titleId = useId()
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className={cx(
        'm-auto wrap-anywhere max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] flex-col rounded-panel border border-line bg-raised text-ink shadow-float open:flex',
        size === 'narrow' ? 'max-w-md' : 'max-w-2xl',
      )}
    >
      {open && (
        <>
          <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-2">
            <h2 id={titleId} className="min-w-0 pt-1 text-section font-semibold">
              {title}
            </h2>
            <IconButton label="Close" icon={<CloseIcon />} onClick={onClose} className="-mr-2" />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">{children}</div>
          {actions && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{actions}</div>}
        </>
      )}
    </dialog>
  )
}

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  children: ReactNode
  confirmLabel: string
  danger?: boolean
}

/** Cancel holds focus first, so Enter cannot destroy anything by accident. */
export function ConfirmDialog({ open, onClose, onConfirm, title, children, confirmLabel, danger }: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      actions={
        <>
          <Button onClick={onClose} data-autofocus>
            Cancel
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-muted">{children}</p>
    </Dialog>
  )
}
