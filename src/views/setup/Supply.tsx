import { Section } from '../../components/View'
import { setup } from '../../content/setup'

export function Supply() {
  return (
    <Section title={setup.supplyTitle}>
      <ul className="measure list-disc space-y-1 pl-5">
        {setup.supply.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="mt-4 measure">{setup.activation}</p>
      <p className="mt-2 measure text-muted">{setup.safeguards}</p>
    </Section>
  )
}
