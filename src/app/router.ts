import { useSyncExternalStore } from 'react'
import { parseRoute, type RouteId } from './routes'

import { flushSaves } from '../state/pending'

let navigated = false
// Registered before React subscribes, so a half-typed field is read while its view is still there.
window.addEventListener('hashchange', () => {
  navigated = true
  ;(document.activeElement as HTMLElement | null)?.blur?.()
  flushSaves()
})

/** False on first load, when focus should stay at the top of the document. */
export const hasNavigated = () => navigated

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export const useRoute = (): RouteId => useSyncExternalStore(subscribe, () => parseRoute(location.hash))
