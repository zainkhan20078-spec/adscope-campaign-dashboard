import { flushSaves } from '../../state/pending'

/** What the pointer is pressing right now, if anything. */
let pressed: Element | null = null
const release = () => (pressed = null)
window.addEventListener('pointerdown', (event) => (pressed = event.target as Element), true)
window.addEventListener('pointerup', release, true)
// A press that turns into a scroll or a context menu never ends with a pointerup.
for (const type of ['pointercancel', 'contextmenu']) {
  window.addEventListener(type, () => {
    release()
    flushSaves()
  }, true)
}
document.addEventListener('visibilitychange', () => document.hidden && flushSaves())

/**
 * Saving can move what is below the field. When a press is what took focus away, wait for it to finish,
 * or the thing being clicked slides out from under the pointer and the click is lost.
 */
export function afterPress(run: () => void) {
  // A dialog's own buttons do not move, and they read the value at once, so it is saved before they act.
  if (!pressed || pressed.closest('dialog button')) return run()
  window.addEventListener('pointerup', () => setTimeout(run), { once: true })
}
