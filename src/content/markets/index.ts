import { ca } from './ca.ts'
import { es } from './es.ts'
import type { Market, MarketId } from './types.ts'
import { uk } from './uk.ts'
import { us } from './us.ts'

export type * from './types.ts'

export const MARKET_IDS = ['uk', 'es', 'us', 'ca'] as const satisfies readonly MarketId[]

export const markets: Record<MarketId, Market> = { uk, es, us, ca }

export const legalDisclaimer = 'These notes are a starting point, not legal advice. Check the current rules before you advertise.'
