import { Button, Dialog } from '../../components/ui'
import { conflictText } from '../../content/reports'
import type { WeekConflict } from '../../domain/conflict'

interface Props {
  conflict: WeekConflict
  onCancel: () => void
  /** Saves this editor's work. */
  onKeep: () => void
  /** Drops this editor's work and leaves what is stored. */
  onOther: () => void
}

/** Shown instead of saving when the record is no longer the one that was opened. */
export function ConflictDialog({ conflict, onCancel, onKeep, onOther }: Props) {
  const { replaced, deleted, changed } = conflictText
  return (
    <Dialog
      open
      onClose={onCancel}
      title={conflictText[conflict.kind].title}
      actions={
        <>
          <Button onClick={onCancel} data-autofocus>
            Cancel
          </Button>
          <Button onClick={onOther}>
            {conflict.kind === 'replaced' ? replaced.discard : conflict.kind === 'deleted' ? deleted.other : changed.other}
          </Button>
          {conflict.kind !== 'replaced' && (
            <Button variant="primary" onClick={onKeep}>
              {conflict.kind === 'deleted' ? deleted.keep : changed.keep}
            </Button>
          )}
        </>
      }
    >
      {conflict.kind === 'changed' ? (
        <div className="space-y-2">
          <p>{changed.theirs(conflict.theirs)}</p>
          <p>{changed.mine(conflict.mine)}</p>
          <p className="text-muted">{changed.note}</p>
        </div>
      ) : (
        <p>{conflictText[conflict.kind].body}</p>
      )}
    </Dialog>
  )
}
