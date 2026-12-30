import { CautionIcon } from '../components/icons'
import { Section } from '../components/Section'
import { beforeLaunch, budgetIntro, cadence, diagnostic, formulaNote, formulas } from '../content/budget'

/** Draws the provisional split that the sentence beneath it states in full. */
function SplitBar({ title, parts }: NonNullable<(typeof beforeLaunch.items)[number]['split']>) {
  return (
    <div aria-hidden="true" className="mb-3">
      <p className="type-small font-semibold text-muted">{title}</p>
      <div
        className="mt-2 grid gap-0.5"
        style={{ gridTemplateColumns: parts.map((part) => `${part.share}fr`).join(' ') }}
      >
        <span className="h-3 rounded-l-mark bg-ink" />
        <span className="h-3 rounded-r-mark border-2 border-dashed border-ink" />
      </div>
      <div className="mt-2 flex justify-between gap-4 type-small leading-tight">
        {parts.map((part) => (
          <p key={part.label} className="last:text-right">
            <strong className="block text-2xl tabular-nums">{part.share}%</strong>
            {part.label}
          </p>
        ))}
      </div>
    </div>
  )
}

/** A stacked fraction, with the same formula as one sentence for screen readers. */
function Fraction({ numerator, denominator, caveat }: (typeof formulas)[number]) {
  return (
    <dd className="mt-4">
      <span className="sr-only">
        {numerator} ÷ {denominator}
        {caveat && `, ${caveat}`}
      </span>
      <span aria-hidden="true" className="flex items-center gap-x-3">
        <span className="inline-grid text-center text-lg leading-snug">
          <span className="pb-1.5">{numerator}</span>
          <span className="border-t-2 border-ink pt-1.5">{denominator}</span>
        </span>
        {caveat && <strong className="text-lg whitespace-nowrap">{caveat}</strong>}
      </span>
    </dd>
  )
}

export function Budget() {
  return (
    <Section id="budget" intro={budgetIntro}>
      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
        {[beforeLaunch, cadence].map((column) => (
          <div key={column.title}>
            <h3 className="border-b-2 border-ink pb-2 type-sub">{column.title}</h3>
            <ul>
              {column.items.map((item) => (
                <li key={item.text} className="border-b border-line py-4 last:border-b-0">
                  {item.split && <SplitBar {...item.split} />}
                  <p className="measure">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <dl className="mt-12 grid rounded-surface bg-surface px-6 md:grid-cols-[1fr_1fr_1.3fr] md:px-0">
        {formulas.map((item) => (
          <div key={item.term} className="border-line py-6 not-first:border-t md:px-7 md:not-first:border-t-0 md:not-first:border-l">
            <dt className="type-sub">{item.term}</dt>
            <Fraction {...item} />
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-x-14 gap-y-8 lg:grid-cols-2">
        <p className="measure text-muted">{formulaNote}</p>
        <div>
          <h3 className="flex items-center gap-2 type-sub text-caution">
            <CautionIcon className="shrink-0" />
            {diagnostic.title}
          </h3>
          <p className="mt-2 measure">{diagnostic.body}</p>
        </div>
      </div>
    </Section>
  )
}
