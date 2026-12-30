import { useEffect, useRef, useState } from 'react'
import { CheckIcon } from '../components/icons'
import { Section } from '../components/Section'
import {
  calendarDates,
  calendarIntro,
  cellText,
  planningNote,
  publishingNote,
  slots,
  weekColumn,
  weeks,
  workflow,
  type CalendarWeek,
  type Slot,
} from '../content/calendar'
import { sections } from '../content/navigation'

const cellId = (week: CalendarWeek, slot: Slot) => `${week.number}-${slot.id}`
const cells = weeks.flatMap((week) => slots.map((slot) => ({ id: cellId(week, slot), week, slot })))
type Cell = (typeof cells)[number]

const slotName = (slot: Slot) => (slot.format ? `${slot.day}, ${slot.format}` : slot.day)

function Detail({ week, slot }: Cell) {
  return (
    <div className="grid content-start gap-x-10 gap-y-3 lg:grid-cols-[3fr_2fr]">
      <div>
        <p className="type-small text-muted">
          <span className="font-semibold text-ink">
            {weekColumn} {week.number}, {slotName(slot)}
          </span>
          <span className="ml-3 inline-block">
            <span aria-hidden="true" className="mr-1.5 inline-block size-2.5 rounded-mark bg-lime outline outline-ink" />
            {cellText.selected}
          </span>
        </p>
        <p className="mt-1 type-sub">{week.entries[slot.id]}</p>
      </div>
      <div className="type-small">
        <h3 className="font-bold">{planningNote.title}</h3>
        <p className="text-muted">{planningNote.body}</p>
      </div>
    </div>
  )
}

export function Calendar() {
  const [selected, setSelected] = useState<string | null>(null)
  const surface = useRef<HTMLDivElement>(null)
  const detail = useRef<HTMLDivElement>(null)
  const current = cells.find((cell) => cell.id === selected)

  /*
   * Below md the detail is a bar stuck to the bottom of the screen. Entries take its height as a
   * scroll margin, so bringing one into view also brings it clear of the bar (WCAG 2.4.11).
   */
  const reveal = (entry: Element) => {
    const bar = detail.current!
    const covered = getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0
    surface.current!.style.setProperty('--bar', `${covered}px`)
    if (covered) entry.scrollIntoView({ block: 'nearest' })
  }

  useEffect(() => {
    const entry = surface.current!.querySelector('[aria-pressed="true"]')
    if (entry) reveal(entry)
    else surface.current!.style.removeProperty('--bar')
  }, [selected])

  return (
    <Section
      id="calendar"
      intro={calendarIntro}
      actions={<p className="type-small font-semibold text-muted">{calendarDates}</p>}
    >
      <div ref={surface} className="flex flex-col overflow-clip rounded-surface bg-surface">
        <div
          ref={detail}
          className={`grid bg-surface md:border-b md:border-line md:px-6 md:py-4 ${
            current
              ? 'max-md:sticky max-md:bottom-0 max-md:z-10 max-md:order-last max-md:max-h-[45dvh] max-md:overflow-y-auto max-md:border-t-2 max-md:border-ink max-md:p-4'
              : ''
          }`}
        >
          {/* From md, invisible copies of every entry reserve the height of the longest one. */}
          {cells.map((cell) => (
            <div key={cell.id} aria-hidden="true" className="invisible col-start-1 row-start-1 max-md:hidden">
              <Detail {...cell} />
            </div>
          ))}
          <div aria-live="polite" className="col-start-1 row-start-1">
            {current ? (
              <Detail {...current} />
            ) : (
              <p className="flex h-full items-center type-sub max-md:hidden">{cellText.idle}</p>
            )}
          </div>
        </div>

        <table role="table" className="w-full table-fixed border-collapse text-left max-md:block">
          <caption className="sr-only">{sections.calendar.title}</caption>
          <colgroup className="max-md:hidden">
            <col className="w-32" />
            <col />
            <col />
            <col />
            <col />
          </colgroup>
          <thead role="rowgroup" className="max-md:sr-only">
            <tr role="row" className="type-small">
              <th role="columnheader" scope="col" className="px-4 py-3 align-bottom font-semibold md:pl-6">
                {weekColumn}
              </th>
              {slots.map((slot) => (
                <th
                  key={slot.id}
                  role="columnheader"
                  scope="col"
                  className={`border-l border-line px-4 py-3 align-bottom font-bold ${
                    slot.id === 'paid' ? 'border-l-2 border-l-control bg-sunken' : ''
                  }`}
                >
                  {slot.day}
                  {slot.format && <span className="block font-normal text-muted">{slot.format}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="max-md:block">
            {weeks.map((week) => (
              <tr key={week.number} role="row" className="border-t border-line max-md:block max-md:first:border-t-0">
                <th
                  role="rowheader"
                  scope="row"
                  className="px-4 py-4 align-top font-normal max-md:flex max-md:items-baseline max-md:gap-3 max-md:pt-6 max-md:pb-3 md:pl-6"
                >
                  <span className="type-sub md:sr-only">{weekColumn} </span>
                  <span className="type-sub tabular-nums md:block md:text-3xl md:leading-none md:font-bold">
                    {week.number}
                  </span>
                  <span className="type-small text-muted md:mt-2 md:block">{week.theme}</span>
                </th>
                {slots.map((slot) => {
                  const id = cellId(week, slot)
                  const on = id === selected
                  const paid = slot.id === 'paid'
                  return (
                    <td
                      key={slot.id}
                      role="cell"
                      className={`border-l border-line p-0 align-top max-md:block max-md:border-t max-md:border-l-0 md:h-px ${
                        paid ? 'bg-sunken md:border-l-2 md:border-l-control' : ''
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setSelected(on ? null : id)}
                        onFocus={(event) => reveal(event.currentTarget)}
                        className={`relative flex size-full min-h-24 flex-col items-start justify-start border-2 px-3.5 py-2.5 text-left type-small max-md:min-h-11 max-md:scroll-mt-20 max-md:scroll-mb-(--bar) md:py-3.5 ${
                          on
                            ? 'border-ink bg-lime font-semibold text-on-lime -outline-offset-8! [--focus:var(--on-lime)]'
                            : `border-transparent -outline-offset-4! ${paid ? 'hover:bg-line/50' : 'hover:bg-sunken'}`
                        }`}
                      >
                        {on && <CheckIcon className="absolute top-0 right-0.5" width={16} height={16} strokeWidth={3} />}
                        <span className="sr-only">
                          {weekColumn} {week.number},{' '}
                        </span>
                        <span className={`mb-1 font-bold md:sr-only ${on ? '' : 'text-muted'}`}>{slotName(slot)}</span>
                        <span className="sr-only">: </span>
                        <span>{week.entries[slot.id]}</span>
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-14 type-sub">{workflow.title}</h3>
      <ol className="mt-5 grid grid-cols-2 gap-y-7 md:grid-cols-4">
        {workflow.steps.map((step, index) => (
          <li key={step} className="group relative pr-4">
            <span aria-hidden="true" className="absolute top-4 right-0 left-0 h-0.5 bg-ink group-last:hidden max-md:group-even:hidden md:group-nth-[4n]:hidden" />
            <span
              aria-hidden="true"
              className="relative grid size-8.5 place-items-center rounded-full border-[3px] border-ink bg-page type-small font-bold tabular-nums"
            >
              {index + 1}
            </span>
            <p className="mt-3 type-small font-semibold">{step}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-x-12 gap-y-6 border-t border-line pt-6 md:grid-cols-[3fr_2fr]">
        <div>
          <p className="measure">{workflow.rules}</p>
          <p className="mt-5 measure type-small text-muted">{publishingNote}</p>
        </div>
        <ul className="type-small font-semibold">
          {workflow.formats.map((format) => (
            <li key={format} className="border-line py-2 not-first:border-t first:pt-0">
              {format}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
