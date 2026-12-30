// Work that has been typed but not saved. It lives outside React so that it outlasts a view change.
import type { MarketId } from '../content/markets/types.ts'

const held = new Map<MarketId, { planId: string; value: unknown }>()
let editing = false
const fields = new Set<string>()

/** The unsaved week of each market, kept while the reader is on another view or another country. */
export const drafts = {
  get cities() {
    return cityDrafts
  },
  set(market: MarketId, planId: string, value: unknown) {
    held.set(market, { planId, value })
  },
  /** Nothing is returned for any other plan than the one the draft was made in. */
  get<T>(market: MarketId, planId: string): T | null {
    const draft = held.get(market)
    return draft?.planId === planId ? (draft.value as T) : null
  },
  /** True when there was something to drop. */
  clear(market: MarketId) {
    return held.delete(market)
  },
  /** While an editor is on screen its draft is not a stored one to be dropped behind the reader's back. */
  setEditing(open: boolean) {
    editing = open
  },
  isEditing: () => editing,
}

const cities = new Map<MarketId, { planId: string; saved: string; pending: readonly string[] }>()

/** A start-city choice not yet applied, kept while the reader is elsewhere. */
export const cityDrafts = {
  set(market: MarketId, planId: string, saved: string, pending: readonly string[]) {
    cities.set(market, { planId, saved, pending })
  },
  /** Nothing once the plan is another, or its saved cities are no longer the ones it was chosen against. */
  get(market: MarketId, planId: string, saved: string) {
    const draft = cities.get(market)
    if (!draft) return null
    if (draft.planId === planId && draft.saved === saved) return draft.pending
    cities.delete(market)
    return null
  },
  clear: (market: MarketId) => void cities.delete(market),
}

/** A box holding text that has not been read into the plan. */
export const markUnsaved = (key: string, unsaved: boolean) => void (unsaved ? fields.add(key) : fields.delete(key))

export const hasUnsavedWork = () => held.size > 0 || cities.size > 0 || fields.size > 0
