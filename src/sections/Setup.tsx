import { useState } from 'react'
import { Section } from '../components/Section'
import {
  activation,
  checklist,
  checklistCountLabel,
  checklistFootnote,
  checklistIntro,
} from '../content/checklist'

export function Setup() {
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set())

  const toggle = (id: string) =>
    setMarked((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <Section id="prerequisites" intro={checklistIntro}>
      <div className="grid gap-x-10 gap-y-12 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="@container min-w-0">
          <div aria-hidden="true" className="grid h-3.5 grid-cols-8 items-center gap-1">
            {checklist.map((item, index) => (
              <span
                key={item.id}
                className={`rounded-mark ${
                  index < marked.size ? 'h-3.5 border-2 border-ink bg-lime' : 'h-1 bg-control'
                }`}
              />
            ))}
          </div>
          <p role="status" className="mt-3 type-sub tabular-nums">
            {marked.size} of {checklist.length} {checklistCountLabel}
          </p>

          {/* Items run down the first column, then the second. */}
          <ul className="mt-4 grid overflow-hidden rounded-surface bg-surface @xl:grid-flow-col @xl:grid-cols-2 @xl:grid-rows-4">
            {checklist.map((item, index) => (
              <li
                key={item.id}
                className={`border-line ${index ? 'border-t' : ''} ${index % 4 === 0 ? '@xl:border-t-0' : ''} ${
                  index >= 4 ? '@xl:border-l' : ''
                }`}
              >
                <label className="flex h-full cursor-pointer gap-4 p-5 hover:bg-sunken has-focus-visible:outline-3 has-focus-visible:rounded-control has-focus-visible:-outline-offset-6 has-focus-visible:outline-ink">
                  <span className="relative size-6 shrink-0">
                    <input
                      type="checkbox"
                      checked={marked.has(item.id)}
                      onChange={() => toggle(item.id)}
                      aria-labelledby={`check-${item.id}`}
                      aria-describedby={`check-${item.id}-detail`}
                      className="m-0 size-6 cursor-pointer appearance-none rounded-mark border-2 border-control outline-none checked:border-on-lime checked:bg-lime"
                    />
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="tick pointer-events-none absolute inset-0 size-6 fill-none stroke-on-lime"
                    >
                      <path
                        d="m5.5 12.5 4.2 4.2L18.5 8"
                        pathLength="1"
                        strokeWidth="2.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span id={`check-${item.id}`} className="block leading-snug font-semibold">
                      {item.title}
                    </span>
                    <span id={`check-${item.id}-detail`} className="mt-1.5 block type-small text-muted">
                      {item.detail}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-4 measure type-small text-muted">{checklistFootnote}</p>
        </div>

        <aside aria-labelledby="activation-title" className="border-t-4 border-ink pt-4">
          <h3 id="activation-title" className="type-small font-semibold text-muted">
            {activation.title}
          </h3>
          <p className="mt-2 type-title text-balance">{activation.draft.title}</p>
          <p className="mt-3 measure">{activation.draft.body}</p>
          <ul className="mt-6 grid gap-x-8 md:grid-cols-3 xl:grid-cols-1">
            {activation.notes.map((note) => (
              <li key={note} className="border-t border-line py-4 type-small text-muted">
                {note}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Section>
  )
}
