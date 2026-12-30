import { Section } from '../../components/View'
import { calendarText } from '../../content/calendar'

export function Guidance() {
  return (
    <Section title="Before anything goes out">
      <div className="grid gap-x-10 gap-y-6 md:grid-cols-[14rem_1fr]">
        <div>
          <h3 className="font-semibold">Workflow</h3>
          <ol className="mt-1 list-decimal pl-5 text-muted">
            {calendarText.workflow.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <dl className="measure space-y-3">
          <div>
            <dt className="font-semibold">Content rules</dt>
            <dd className="text-muted">
              {calendarText.rights} {calendarText.checkBeforeLive}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Formats</dt>
            <dd className="text-muted">
              <ul className="list-disc pl-5">
                {calendarText.formats.map((format) => (
                  <li key={format}>{format}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Where to publish</dt>
            <dd className="text-muted">{calendarText.publishing}</dd>
          </div>
        </dl>
      </div>
    </Section>
  )
}
