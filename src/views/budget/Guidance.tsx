import { TBody, Table, Td, Th, THead, Tr } from '../../components/ui'
import { Section } from '../../components/View'
import { budgetText } from '../../content/budget'
import { metricDetails } from '../../content/reports'

const formulas = [metricDetails.costPerQualifiedLead, metricDetails.acquisitionCost, metricDetails.roas]

export function Guidance() {
  return (
    <>
      <Section title={budgetText.cadenceTitle}>
        <dl className="max-w-3xl divide-y divide-line border-y border-line">
          {budgetText.cadence.map(({ when, what }) => (
            <div key={when} className="grid gap-x-6 py-2.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <dt className="font-semibold">{when}</dt>
              <dd className="measure">{what}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title={budgetText.rulesTitle}>
        <ul className="measure list-disc space-y-1 pl-5">
          {budgetText.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </Section>
      <Section title={budgetText.formulasTitle}>
        <div className="max-w-3xl">
          <Table caption={budgetText.formulasTitle}>
            <THead>
              <Tr>
                <Th>{budgetText.formulaColumns.measure}</Th>
                <Th>{budgetText.formulaColumns.formula}</Th>
                <Th>{budgetText.formulaColumns.note}</Th>
              </Tr>
            </THead>
            <TBody>
              {formulas.map((formula) => (
                <Tr key={formula.label}>
                  <Th scope="row">{formula.label}</Th>
                  <Td>{formula.formula}</Td>
                  <Td>{formula.note}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      </Section>
    </>
  )
}
