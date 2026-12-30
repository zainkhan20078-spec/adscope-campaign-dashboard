// Saves waiting for a press to end, or for a box to be left. Anything that takes the page away runs them first.
const waiting = new Set<() => void>()

/** Returns a function that withdraws it. */
export function deferSave(run: () => void) {
  waiting.add(run)
  return () => void waiting.delete(run)
}

export function flushSaves() {
  const runs = [...waiting]
  waiting.clear()
  runs.forEach((run) => run())
}
