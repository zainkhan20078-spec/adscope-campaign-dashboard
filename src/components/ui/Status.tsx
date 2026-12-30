import type { ReactNode } from 'react'
import type { Condition, ConditionState } from '../../domain/gates'
import { cx } from './cx'
import { BadIcon, GoodIcon, PendingIcon, WarnIcon } from './icons'

export type Tone = 'good' | 'warn' | 'bad' | 'neutral'

const tones = {
  good: { Icon: GoodIcon, colour: 'text-good' },
  warn: { Icon: WarnIcon, colour: 'text-warn' },
  bad: { Icon: BadIcon, colour: 'text-bad' },
  neutral: { Icon: PendingIcon, colour: 'text-muted' },
}

/** An icon and words. */
export function Status({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  const { Icon, colour } = tones[tone]
  return (
    <span className={cx('inline-flex items-start gap-1.5 font-semibold', colour, className)}>
      <Icon size={16} className="mt-[0.2em] shrink-0" />
      {/* The only baseline-aligned item, so rows line their titles up with the words, not the icon. */}
      <span className="self-baseline">{children}</span>
    </span>
  )
}

const conditions: Record<ConditionState, { tone: Tone; word: string }> = {
  met: { tone: 'good', word: 'Met' },
  unmet: { tone: 'warn', word: 'Not met' },
  'needs-data': { tone: 'neutral', word: 'Needs data' },
}

/** The conditions for widening, each with its state and where to act on it. */
export function ConditionList({ conditions: items, className }: { conditions: readonly Condition[]; className?: string }) {
  return (
    <ul className={cx('divide-y divide-line border-y border-line', className)}>
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
          <Status tone={conditions[item.state].tone} className="w-full shrink-0 sm:w-32">
            {conditions[item.state].word}
          </Status>
          <div className="min-w-52 flex-1">
            <p className="font-semibold">{item.label}</p>
            <p className="text-muted">{item.detail}</p>
          </div>
          {item.state !== 'met' && !location.hash.startsWith(item.fixHref) && (
            <a href={item.fixHref} className="font-semibold underline underline-offset-3">
              {fixLabel[item.fixHref] ?? 'Open'}
              <span className="sr-only">: {item.label}</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

const fixLabel: Record<string, string> = {
  '#/areas': 'Go to Areas',
  '#/budget': 'Go to Budget',
  '#/reports': 'Go to Reports',
}
