import { CautionIcon } from '../components/icons'
import { Section } from '../components/Section'
import { campaignStructure, stages, stageText } from '../content/stages'

export function Strategy() {
  return (
    <Section id="campaigns">
      <div className="@container">
        {/* One line, three stops. Each gate sits on the line before the stage it opens. */}
        <ol className="grid @3xl:grid-cols-3">
          {stages.map((stage, index) => {
            const next = stages[index + 1]
            return (
              <li key={stage.id} className="relative flex flex-col pl-12 @3xl:pl-0">
                {/* Vertical line on narrow screens, horizontal from 56rem. */}
                {next && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-[13px] w-1.5 bg-ink @3xl:top-[3.25rem] @3xl:bottom-auto @3xl:left-0 @3xl:h-1.5 @3xl:w-full"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-0 grid size-8 place-items-center rounded-full border-[6px] border-ink @3xl:top-10 ${
                    index === 0 ? 'bg-lime' : 'bg-page'
                  }`}
                >
                  {index === 0 && <span className="size-2 rounded-full bg-on-lime" />}
                </span>

                <div className="pb-6 @3xl:order-2 @3xl:pr-10 @3xl:pb-0">
                  <h3 className="text-2xl leading-8 font-bold">{stage.name}</h3>
                  <p className="type-small text-muted">{stage.level}</p>
                  <p className="mt-3 font-semibold">{stage.scope}</p>
                  <ul className="mt-3 type-small text-muted">
                    {stage.points.map((point) => (
                      <li key={point} className="mt-1.5">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="@3xl:order-1 @3xl:mb-3 @3xl:flex @3xl:h-28 @3xl:items-center @3xl:justify-end @3xl:pr-7 @3xl:pl-14">
                  {next && (
                    <p className="relative mb-8 -ml-12 max-w-[18rem] rounded-control border-[3px] border-ink bg-page px-3 py-2.5 type-small leading-snug font-semibold @3xl:mb-0 @3xl:ml-0 @3xl:w-48">
                      <span className="sr-only">{next.name}: </span>
                      <span className="block font-normal text-muted">{stageText.gateMark}</span>
                      {next.gateSummary}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>

        <p className="mt-12 text-2xl leading-snug font-semibold text-balance">{campaignStructure.objective}</p>
        <dl className="mt-6 border-t border-line">
          {campaignStructure.notes.map((note) => (
            <div key={note.title} className="grid gap-x-8 gap-y-1 border-b border-line py-4 @2xl:grid-cols-[15rem_1fr]">
              <dt className={`flex items-start gap-2 font-semibold ${note.caution ? 'text-caution' : ''}`}>
                {note.caution && <CautionIcon className="mt-0.5 shrink-0" />}
                {note.title}
              </dt>
              <dd className="measure text-muted">{note.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  )
}
