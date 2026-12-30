import { markets } from '../content/markets/index.ts'
import type { MarketId } from '../content/markets/types.ts'

/** Shown where a figure cannot be calculated yet. */
export const MISSING = '—'

/** How a market writes numbers and reads what is typed. */
interface Rules {
  /** Marks that may group thousands, and the one that marks decimals. */
  group: readonly string[]
  decimal: '.' | ','
  /** Also read "12,50" as twelve and a half, where the comma cannot be grouping thousands. */
  commaDecimalToo?: boolean
  /** What may stand before or after an amount. */
  symbol: RegExp
  /** The symbol follows the number. */
  after?: boolean
  examples: { money: string; integer: string; decimal: string }
}

const english = { money: '1,200 or 12.50', integer: '40', decimal: '12.5' }

const rules: Record<MarketId, Rules> = {
  uk: { group: [','], decimal: '.', symbol: /^£\s*/, examples: english },
  us: { group: [','], decimal: '.', symbol: /^(US)?\$\s*/, examples: english },
  ca: { group: [',', ' '], decimal: '.', commaDecimalToo: true, // Quebec writes "2 000 $" and "2 000 $ CA".
    symbol: /^(?:(?:CA|C) ?\$|\$(?: ?CA\b)?)\s*|\s*\$(?: ?CA)?$/, examples: english },
  es: {
    group: ['.', ' '],
    decimal: ',',
    symbol: /^€\s*|\s*€$/,
    after: true,
    examples: { money: '1.200 or 12,50', integer: '40', decimal: '12,5' },
  },
}

const cache = new Map<string, Intl.NumberFormat>()

function intl(market: MarketId, options: Intl.NumberFormatOptions) {
  const key = market + JSON.stringify(options)
  let format = cache.get(key)
  if (!format) {
    // Grouping is always on: Spain's default would write 1200 beside 12.000.
    format = new Intl.NumberFormat(markets[market].locales.number, { useGrouping: true, ...options })
    cache.set(key, format)
  }
  return format
}

/** Whole units or two places, never one. */
const places = (value: number) => (Number.isInteger(Math.round(value * 100) / 100) ? 0 : 2)

const plain = (value: number, market: MarketId) => intl(market, { maximumFractionDigits: 2 }).format(value)

/** £1,200, US$31.22 or 1.200 €: pence or cents only when there are some. */
export function formatMoney(value: number | null, market: MarketId) {
  if (value === null) return MISSING
  const digits = places(value)
  const body = intl(market, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Math.abs(value))
  const sign = value < 0 && Math.round(value * 100) !== 0 ? '-' : ''
  const label = markets[market].currencyLabel
  return rules[market].after ? `${sign}${body}\u00a0${label}` : `${sign}${label}${body}`
}

export const formatNumber = (value: number | null, market: MarketId) =>
  value === null ? MISSING : plain(value, market)

/** Takes a fraction: 0.0123 is 1.2%. */
export const formatPercent = (value: number | null, market: MarketId) =>
  value === null ? MISSING : intl(market, { style: 'percent', maximumFractionDigits: 1 }).format(value)

/** 1.48× */
export const formatTimes = (value: number | null, market: MarketId) =>
  value === null ? MISSING : `${plain(value, market)}×`

/**
 * What a spreadsheet set up for the country expects in a CSV. Where the comma marks decimals, Excel
 * splits columns on semicolons and would read "12.5" as something else.
 */
export function csvStyle(market: MarketId) {
  const { decimal } = rules[market]
  return { decimal, separator: decimal === ',' ? ';' : ',' }
}

/** Where the currency symbol stands beside a box. */
export const symbolAfter = (market: MarketId) => Boolean(rules[market].after)

export type NumberKind = 'money' | 'decimal' | 'integer'

type ParsedNumber = { ok: true; value: number | null } | { ok: false; error: string }

export const MAX_NUMBER = 1_000_000_000

/** Splits typed text into whole and decimal digits, or returns null when it could mean two things or nothing. */
function split(body: string, { group, decimal, commaDecimalToo }: Rules) {
  const negative = body.startsWith('-')
  const text = negative ? body.slice(1) : body
  const parts = (mark: string) => text.split(mark)
  const grouped = (whole: string) =>
    /^\d+$/.test(whole) ||
    group.some((mark) => {
      const [first, ...rest] = whole.split(mark)
      return /^[1-9]\d{0,2}$/.test(first!) && rest.length > 0 && rest.every((part) => /^\d{3}$/.test(part))
    })
  const read = (mark: string) => {
    const [whole, fraction, extra] = parts(mark) as [string, string?, string?]
    if (extra !== undefined || (fraction !== undefined && !/^\d+$/.test(fraction))) return null
    if (whole === '' ? fraction === undefined : !grouped(whole)) return null
    return { whole: whole.replace(/\D/g, ''), fraction: fraction ?? '', negative, mark: fraction === undefined ? null : mark }
  }
  const found = read(decimal)
  if (found) return found
  // One or two digits after a lone comma cannot be a group of thousands.
  return commaDecimalToo && /,\d{1,2}$/.test(text) && !text.includes('.') ? read(',') : null
}

const normalise = (text: string, market: MarketId, kind: NumberKind) => {
  // Every kind of space, including those a spreadsheet puts in a pasted number, counts as one space.
  const body = text.replace(/\s+/g, ' ').trim()
  return kind === 'money' ? body.replace(rules[market].symbol, '').trim() : body
}

function refusal(body: string, kind: NumberKind, market: MarketId) {
  const { decimal, examples } = rules[market]
  const thousands = decimal === ',' ? '.' : ','
  // The two habits that would otherwise be read a thousand times too large or small.
  const otherThousands = new RegExp(`^\\d{1,3}\\${decimal}\\d{3}$`).test(body)
  const otherDecimal = new RegExp(`^\\d+\\${thousands}\\d{1,2}$`).exec(body)
  if (otherThousands) {
    return `For thousands type ${body.replace(decimal, thousands)} or ${body.replace(decimal, '')}. A ${decimal === ',' ? 'comma' : 'dot'} marks decimals here.`
  }
  if (otherDecimal) return `Use a ${decimal === ',' ? 'comma' : 'dot'} for decimals: ${body.replace(thousands, decimal)}.`
  return `Enter a number, for example ${examples[kind]}.`
}

/**
 * Reads what a person typed, by the market's rule. Thousands separators must group in threes and the
 * currency symbol is accepted; anything that would need rounding or guessing is refused. Blank means
 * no value.
 */
export function parseNumberInput(
  text: string,
  kind: NumberKind,
  market: MarketId,
  { min = 0, max = MAX_NUMBER }: { min?: number; max?: number } = {},
): ParsedNumber {
  if (text.trim() === '') return { ok: true, value: null }
  const body = normalise(text, market, kind)
  const found = split(body, rules[market])
  if (!found) {
    const error = refusal(body, kind, market)
    return { ok: false, error: kind === 'integer' && error.startsWith('Use a ') ? 'Enter a whole number.' : error }
  }
  if (kind === 'integer' && found.fraction) {
    return { ok: false, error: found.fraction.length === 3 ? refusal(body, kind, market) : 'Enter a whole number.' }
  }
  if (found.fraction.length > 2) return { ok: false, error: refusal(body, kind, market).replace(/^Enter a number.*/, 'Use no more than two decimal places.') }
  const value = Number(`${found.negative ? '-' : ''}${found.whole || 0}.${found.fraction || 0}`)
  const show = (n: number) => (kind === 'money' ? formatMoney(n, market) : formatNumber(n, market))
  if (value < min) return { ok: false, error: `Enter ${show(min)} or more.` }
  if (value > max) return { ok: false, error: `Enter ${show(max)} or less.` }
  return { ok: true, value: value === 0 ? 0 : value }
}

/**
 * Says back how text holding a separator was understood, so that "1.200" is never taken one way while
 * the writer meant another. null when there is nothing to explain or the text cannot be read.
 */
export function readingNote(text: string, kind: NumberKind, market: MarketId) {
  const parsed = parseNumberInput(text, kind, market, { max: Number.MAX_VALUE })
  const body = normalise(text, market, kind)
  if (!parsed.ok || parsed.value === null || !/[., ]/.test(body)) return null
  const shown = kind === 'money' ? formatMoney(parsed.value, market) : formatNumber(parsed.value, market)
  const found = split(body, rules[market])!
  const { decimal, group } = rules[market]
  const commaDecimal = found.mark === ','
  const dotThousands = group.includes('.') && body.includes('.')
  return `Read as ${shown}.${dotThousands ? ' The dot marks thousands.' : commaDecimal && (decimal === ',' || group.includes(',')) ? ' The comma marks decimals.' : ''}`
}

/** The text a number field shows for a stored value. */
export function toInputText(value: number | null, kind: NumberKind, market: MarketId): string {
  if (value === null) return ''
  const digits = kind === 'money' ? places(value) : 0
  return intl(market, { minimumFractionDigits: digits, maximumFractionDigits: 2 }).format(value)
}
