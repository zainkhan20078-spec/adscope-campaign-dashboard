import { TBody, Table, Td, Th, THead, Tr } from '../../components/ui'
import { Section } from '../../components/View'
import { adPalette, creativeText } from '../../content/creative'

export function Brand() {
  const columns = creativeText.paletteColumns
  return (
    <>
      <Section title={creativeText.paletteTitle} description={creativeText.paletteNote}>
        <div className="max-w-3xl">
          <Table caption={creativeText.paletteTitle}>
            <THead>
              <Tr>
                <Th>{columns.colour}</Th>
                <Th>{columns.value}</Th>
                <Th>{columns.use}</Th>
              </Tr>
            </THead>
            <TBody>
              {adPalette.map((colour) => (
                <Tr key={colour.value}>
                  <Th scope="row">
                    <span className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 rounded-mark border border-control"
                        style={{ backgroundColor: colour.value }}
                      />
                      {colour.name}
                    </span>
                  </Th>
                  <Td className="tabular-nums">{colour.value}</Td>
                  <Td>{colour.use}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      </Section>
      <Section title={creativeText.rulesTitle}>
        <ul className="measure list-disc space-y-1 pl-5">
          {creativeText.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </Section>
    </>
  )
}
