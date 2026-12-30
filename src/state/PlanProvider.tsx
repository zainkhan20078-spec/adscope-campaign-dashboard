import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { MARKET_IDS, markets } from '../content/markets/index.ts'
import type { MarketId, SampleLocale } from '../content/markets/types.ts'
import { localIsoDate, type IsoDate } from '../domain/dates.ts'
import { examplePlan } from '../domain/example.ts'
import {
  clashingReport,
  emptyPlan,
  isEmptyPlan,
  type AdCopyId,
  type Areas,
  type Budget,
  type Business,
  type ChecklistEntry,
  type ChecklistId,
  type Plan,
  type Post,
  type PostId,
  type StageId,
  type WeeklyReport,
} from '../domain/plan.ts'
import { serialisePlan } from '../domain/validate.ts'
import { drafts, hasUnsavedWork } from './drafts.ts'
import { flushSaves } from './pending.ts'
import { changes, initialWorkspace, workspaceReducer, type Undo } from './reducer.ts'
import {
  browserStorage,
  loadMarket,
  loadPlan,
  parseStored,
  repairDates,
  saveMarket,
  savePlan,
  storageKey,
  type PlanStorage,
  type StorageNotice,
} from './storage.ts'
import { useToday } from './useToday.ts'

interface PlanContextValue {
  /** The plan of the market being looked at. */
  plan: Plan
  /** The stored plan of any market, for example to say what an import would replace. */
  planFor: (market: MarketId) => Plan
  /** Shows another market's plan. Nothing is lost by switching. */
  switchMarket: (market: MarketId) => void
  /** `memory`: changes last only until the page closes. */
  saveStatus: 'saved' | 'memory'
  notice: StorageNotice | null
  dismissNotice: () => void
  /** A change from another tab dropped an unsaved week. */
  draftDropped: boolean
  /** The plan as stored now, taking in anything another tab has saved. */
  readPlan: () => Plan

  updateBusiness: (patch: Partial<Business>) => void
  updateBudget: (patch: Partial<Budget>) => void
  /** Snapped to the Monday of the chosen week. */
  setLaunchDate: (date: IsoDate | null) => void
  /** A launch date waiting to be confirmed; undefined when none is. Held here so it outlasts the page. */
  launchAsk: IsoDate | null | undefined
  askLaunchDate: (date: IsoDate | null | undefined) => void
  updateChecklist: (id: ChecklistId, patch: Partial<ChecklistEntry>) => void
  updatePost: (id: PostId, patch: Partial<Omit<Post, 'text'>>) => void
  /** In the sample language now shown; null goes back to the sample. */
  setPostText: (id: PostId, text: string | null) => void
  setAdText: (id: AdCopyId, text: string | null) => void
  updateAreas: (patch: Partial<Areas>) => void
  setStartCities: (ids: readonly string[]) => void
  setLanguage: (language: SampleLocale) => void
  /** With `undoLabel` the move can be undone, which also restores which weeks count. */
  moveArea: (area: StageId, undoLabel?: string) => void
  /** False when another report already holds that week and area. */
  saveReport: (report: WeeklyReport) => boolean
  deleteReport: (id: string) => void

  /** Replaces the plan of the market it belongs to and shows it. Confirm with the reader first. */
  replacePlan: (plan: Plan, label: string) => void
  loadExample: (market?: MarketId) => void
  /** Clears the current market's plan only. */
  reset: (label?: string) => void

  undo: Undo | null
  undoLast: () => void
  dismissUndo: () => void
}

const PlanContext = createContext<PlanContextValue | null>(null)

const storedText = (storage: PlanStorage | null, market: MarketId) => {
  try {
    return storage?.getItem(storageKey(market)) ?? null
  } catch {
    return null
  }
}

const perMarket = <T,>(value: (market: MarketId) => T) =>
  Object.fromEntries(MARKET_IDS.map((market) => [market, value(market)])) as Record<MarketId, T>

export function PlanProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(() => {
    const storage = browserStorage()
    return {
      storage,
      market: loadMarket(storage),
      plans: perMarket((market) => ({ raw: storedText(storage, market), ...loadPlan(storage, market) })),
    }
  })
  const [state, dispatch] = useReducer(workspaceReducer, null, () =>
    initialWorkspace(perMarket((market) => loaded.plans[market].plan), loaded.market),
  )
  const [notices, setNotices] = useState(() => perMarket((market) => loaded.plans[market].notice))
  const [writeFailed, setWriteFailed] = useState(() => perMarket(() => false))
  const [dropped, setDropped] = useState(() => perMarket(() => false))
  const today = useToday()
  const [asks, setAsks] = useState<Partial<Record<MarketId, IsoDate | null>>>({})
  const latest = useRef(state)
  latest.current = state
  /** The stored text of each market as this tab last read or wrote it. */
  const seen = useRef(perMarket((market) => loaded.plans[market].raw))
  const writable = useRef(perMarket((market) => loaded.plans[market].canSave))
  const saved = useRef(perMarket((market) => loaded.plans[market].plan))
  const changedHere = useRef(new Set<MarketId>())
  const { market } = state
  const inMemory = (id: MarketId) => !writable.current[id] || writeFailed[id]
  const unsaved = useRef(inMemory)
  unsaved.current = inMemory

  /** Every change starts from what is stored, so a tab that has fallen behind cannot undo another's work. */
  const readPlan = useCallback(
    (id: MarketId): Plan => {
      const current = () => latest.current.slots[id].plan
      const raw = storedText(loaded.storage, id)
      if (raw === null || raw === seen.current[id]) return current()
      seen.current[id] = raw
      const day = localIsoDate(new Date())
      const parsed = parseStored(raw, id, day)
      if (!parsed.ok) {
        writable.current[id] = false
        setNotices((all) => ({ ...all, [id]: { kind: 'foreign', raw, reason: parsed.error } }))
        return current()
      }
      const { plan } = repairDates(parsed.plan, day)
      if (!(drafts.isEditing() && latest.current.market === id) && drafts.clear(id)) {
        setDropped((all) => ({ ...all, [id]: true }))
      }
      saved.current[id] = plan
      const action = { type: 'sync', market: id, plan } as const
      latest.current = workspaceReducer(latest.current, action)
      dispatch(action)
      return plan
    },
    [loaded],
  )

  useEffect(() => {
    for (const id of MARKET_IDS) {
      const { plan, revision } = state.slots[id]
      if (revision === 0 || plan === saved.current[id] || !writable.current[id]) continue
      saved.current[id] = plan
      const ok = savePlan(loaded.storage, plan)
      if (ok) seen.current[id] = serialisePlan(plan)
      setWriteFailed((all) => (all[id] === !ok ? all : { ...all, [id]: !ok }))
    }
  }, [state.slots, loaded])

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      const id = MARKET_IDS.find((m) => event.key === storageKey(m))
      if (id) readPlan(id)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [readPlan])

  // The one guard against leaving with work that would be lost.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      const lost = [...changedHere.current].some(
        (id) => unsaved.current(id) && !isEmptyPlan(latest.current.slots[id].plan),
      )
      if (hasUnsavedWork() || lost) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const shared = useMemo(() => {
    const switchMarket = (id: MarketId) => {
      flushSaves()
      readPlan(id)
      saveMarket(loaded.storage, id)
      dispatch({ type: 'switch', market: id })
    }
    const replacePlan = (plan: Plan, label: string) => {
      const id = plan.market
      changedHere.current.add(id)
      readPlan(id)
      drafts.clear(id)
      drafts.cities.clear(id)
      setAsks((all) => ({ ...all, [id]: undefined }))
      saveMarket(loaded.storage, id)
      // A new identity, so that nothing typed against the old plan can be saved into this one.
      dispatch({ type: 'replace', plan: { ...plan, id: crypto.randomUUID() }, label })
    }
    return { switchMarket, replacePlan }
  }, [readPlan, loaded])

  // Bound to one market, so that a late save from a field just left still lands in its own plan.
  const actions = useMemo(() => {
    const begin = () => {
      changedHere.current.add(market)
      return readPlan(market)
    }
    const edit = (change: (plan: Plan) => Plan) => {
      begin()
      dispatch({ type: 'edit', market, change })
    }
    return {
      updateBusiness: (patch: Partial<Business>) => edit(changes.business(patch)),
      updateBudget: (patch: Partial<Budget>) => edit(changes.budget(patch)),
      setLaunchDate: (date: IsoDate | null) => edit(changes.launchDate(date)),
      askLaunchDate: (date: IsoDate | null | undefined) => setAsks((all) => ({ ...all, [market]: date })),
      updateChecklist: (id: ChecklistId, patch: Partial<ChecklistEntry>) => edit(changes.checklist(id, patch)),
      updatePost: (id: PostId, patch: Partial<Omit<Post, 'text'>>) => edit(changes.post(id, patch)),
      setPostText: (id: PostId, text: string | null) => edit(changes.postText(id, text)),
      setAdText: (id: AdCopyId, text: string | null) => edit(changes.adText(id, text)),
      updateAreas: (patch: Partial<Areas>) => edit(changes.areas(patch)),
      setStartCities: (ids: readonly string[]) => edit(changes.startCities(ids, localIsoDate(new Date()))),
      setLanguage: (language: SampleLocale) => edit(changes.language(language)),
      moveArea: (area: StageId, undoLabel?: string) => {
        const change = changes.moveArea(area, localIsoDate(new Date()))
        if (!undoLabel) return edit(change)
        begin()
        dispatch({ type: 'destroy', market, label: undoLabel, change, restore: changes.restoreArea })
      },
      saveReport: (report: WeeklyReport) => {
        if (clashingReport(begin().reports, report)) return false
        dispatch({ type: 'edit', market, change: changes.saveReport(report) })
        return true
      },
      deleteReport: (id: string) => {
        begin()
        dispatch({
          type: 'destroy',
          market,
          label: 'Week deleted',
          change: changes.deleteReport(id),
          restore: changes.restoreReport,
          focus: `[data-week="${CSS.escape(id)}"]`,
        })
      },
      readPlan: () => readPlan(market),
      reset: (label = `${markets[market].country} plan reset`) => shared.replacePlan(emptyPlan(market), label),
      undoLast: () => {
        begin()
        if (!latest.current.slots[market].undo?.narrow) drafts.clear(market)
        dispatch({ type: 'undo', market })
      },
      dismissUndo: () => dispatch({ type: 'dismissUndo', market }),
      dismissNotice: () => {
        setNotices((all) => ({ ...all, [market]: null }))
        setDropped((all) => ({ ...all, [market]: false }))
      },
    }
  }, [market, readPlan, shared])

  const slot = state.slots[market]
  const value: PlanContextValue = {
    ...actions,
    ...shared,
    plan: slot.plan,
    planFor: (id) => state.slots[id].plan,
    saveStatus: inMemory(market) ? 'memory' : 'saved',
    notice: notices[market],
    draftDropped: dropped[market],
    undo: slot.undo,
    launchAsk: asks[market],
    loadExample: (id = market) => shared.replacePlan(examplePlan(id, today), 'Example data loaded'),
  }

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>
}

export function usePlan(): PlanContextValue {
  const value = useContext(PlanContext)
  if (!value) throw new Error('usePlan needs a PlanProvider above it.')
  return value
}
