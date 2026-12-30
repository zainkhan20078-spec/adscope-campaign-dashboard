/** How far 13px text reaches above and below its baseline. */
const ASCENT = 11
const DESCENT = 3
const GAP = 3

/**
 * The baseline for a value label over a bar. It sits just above the bar unless that would put it on
 * the reference line, in which case it moves above the line.
 */
export function labelBaseline(barTop: number, lineY: number | null): number {
  const resting = barTop - 5
  if (lineY === null) return resting
  const crosses = resting - ASCENT - GAP < lineY && resting + DESCENT + GAP > lineY
  return crosses ? lineY - DESCENT - GAP : resting
}

/** The space a centred label takes up, with a little clearance, so that lines can be kept out of it. */
export function labelBox(centre: number, baseline: number, label: string) {
  const width = label.length * 7.5 + 6
  return { x: centre - width / 2, y: baseline - ASCENT - 1, width, height: ASCENT + DESCENT + 2 }
}

/** Whether every label fits its own column, so neighbours cannot touch. */
export const labelsFit = (labels: readonly string[], band: number) =>
  labels.every((label) => label.length * 7.5 + 8 <= band)
