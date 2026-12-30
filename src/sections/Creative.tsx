import type { CSSProperties } from 'react'
import { Section } from '../components/Section'
import { activation } from '../content/checklist'
import { adConcept, carousel, creativeIntro, processSteps, styleNote, video } from '../content/creative'

/** Scene lengths in seconds, read from the "3–10s" labels so the bar stays true to the copy. */
const scenes = video.scenes.map((scene) => {
  const [from, to] = scene.time.match(/\d+/g)!.map(Number)
  return { ...scene, seconds: to - from }
})

function AdPreview() {
  return (
    <figure className="mx-auto w-full max-w-md lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:grid lg:grid-rows-subgrid lg:gap-y-0">
      <figcaption className="mb-3 type-small text-muted">
        <span className="block font-semibold">{activation.draft.title}</span>
        <span className="block">
          {adConcept.headlineLabel}: {adConcept.headline.join(' ')}
        </span>
      </figcaption>
      <div className="overflow-hidden rounded-surface bg-surface">
        <p className="p-4 type-small">{adConcept.body}</p>
        <div className="flex aspect-[4/5] flex-col border-y border-line surface-panel p-6 sm:p-8">
          <p className="my-auto text-[clamp(2rem,10vw,2.75rem)] leading-[1.02] font-bold tracking-[-0.025em] text-balance">
            {adConcept.headline.map((line, index) => (
              <span key={line} className={`block ${index ? 'mt-3 text-on-panel-muted' : ''}`}>
                {line}
              </span>
            ))}
          </p>
          <p className="border-t border-on-panel/20 pt-4 type-sub">{adConcept.tagline}</p>
        </div>
        <div className="p-4">
          <p className="rounded-control border border-control px-4 py-2.5 text-center type-small font-semibold">
            {adConcept.cta}
          </p>
        </div>
      </div>
    </figure>
  )
}

function VideoOutline() {
  return (
    <div className="@container">
      <h3 className="type-sub">{video.title}</h3>
      {/* Proportional to time: columns when there is room, rows when there is not. */}
      <ol
        className="mt-4 grid gap-y-1 @xl:gap-x-1 @xl:[grid-template-columns:var(--columns)]"
        style={{ '--columns': scenes.map((s) => `minmax(0,${s.seconds}fr)`).join(' ') } as CSSProperties}
      >
        {scenes.map((scene) => (
          <li key={scene.time} className="flex gap-4 @xl:block">
            <span
              aria-hidden="true"
              className="w-2 shrink-0 rounded-mark bg-ink @xl:block @xl:h-3 @xl:w-full"
            />
            <div
              className="py-1 [--second:1.1rem] @max-xl:min-h-[calc(var(--seconds)*var(--second))] @xl:pt-3 @xl:pr-2 lg:[--second:0.75rem]"
              style={{ '--seconds': scene.seconds } as CSSProperties}
            >
              <p className="type-small font-bold tabular-nums">{scene.time}</p>
              <p className="type-small">{scene.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 type-small text-muted">{video.note}</p>
    </div>
  )
}

/** One line runs from the first stop to the last; the lime in each stop grows until the last is full. */
function Carousel() {
  return (
    <>
      <h3 id="carousel-title" className="mt-16 type-sub">
        {carousel.title}
      </h3>
      <div
        role="region"
        aria-labelledby="carousel-title"
        tabIndex={0}
        className="mt-4 snap-x snap-mandatory overflow-x-auto rounded-control pb-2"
      >
        <ol className="grid auto-cols-[78%] grid-flow-col gap-3 sm:auto-cols-[minmax(10.5rem,1fr)]">
          {carousel.frames.map((frame, index) => (
            <li
              key={frame}
              className="@container relative flex aspect-[4/5] snap-start flex-col justify-between rounded-surface surface-panel p-5"
            >
              <span className="type-small text-on-panel-muted tabular-nums">{index + 1}</span>
              {/* One frame plus one gap long, so it ends on the next stop. */}
              {index < carousel.frames.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-[31%] left-11 z-10 h-3 w-[calc(100%+0.75rem)] bg-control"
                />
              )}
              <span
                aria-hidden="true"
                className="absolute top-[calc(31%-1.125rem)] left-5 z-20 grid size-12 place-items-center rounded-full border-[6px] border-on-panel bg-panel"
              >
                <span
                  className="aspect-square rounded-full bg-lime"
                  style={{ width: `${((index + 1) / carousel.frames.length) * 100}%` }}
                />
              </span>
              <p className="text-[clamp(1.25rem,12cqw,1.75rem)] leading-[1.08] font-bold tracking-[-0.02em] text-pretty">{frame}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}

export function Creative() {
  return (
    <Section id="creative" intro={creativeIntro}>
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:grid-rows-[auto_auto] lg:gap-y-0">
        <AdPreview />
        <div className="flex min-w-0 flex-col gap-10 lg:col-start-2 lg:row-start-2">
          <VideoOutline />

          <div className="grid flex-1 gap-x-10 gap-y-8 border-t border-line pt-8 sm:grid-cols-2">
            <ol className="flex flex-col">
              {processSteps.map((step, index) => (
                <li key={step} className="flex flex-1 items-center gap-4 border-line py-2.5 type-sub not-first:border-t">
                  <span className="w-3 text-muted tabular-nums">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="flex flex-col">
              <div aria-hidden="true" className="flex min-h-28 flex-1">
                <span className="flex-1 rounded-l-control border border-control bg-on-lime" />
                <span className="flex-1 rounded-r-control border border-l-0 border-control bg-lime" />
              </div>
              <p className="mt-4 type-small text-muted">{styleNote}</p>
            </div>
          </div>
        </div>
      </div>

      <Carousel />
    </Section>
  )
}
