import { Section } from '../../components/View'
import { areasText } from '../../content/areas'

export function CampaignNotes() {
  return (
    <Section title={areasText.notesTitle}>
      <dl className="border-b border-line">
        {areasText.notes.map((note) => (
          <div key={note.title} className="grid gap-x-8 gap-y-1 border-t border-line py-3 sm:grid-cols-[15rem_minmax(0,1fr)]">
            <dt className="font-semibold">{note.title}</dt>
            <dd className="measure text-muted">{note.body}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
