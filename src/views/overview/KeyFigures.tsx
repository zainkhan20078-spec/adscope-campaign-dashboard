import { OutsideNote } from '../../components/OutsideNote'
import { Figure, Figures } from '../../components/ui'
import { figureText, overview } from '../../content/overview'
import { formatMoney, formatNumber, formatTimes } from '../../domain/format'
import { usePlan } from '../../state/PlanProvider'
import type { Headline } from '../../domain/overview'

export function KeyFigures({ figures }: { figures: Headline }) {
  const { spend, leads, cost, roas } = figureText
  const { market } = usePlan().plan
  return (
    <section aria-label={overview.figuresLabel}>
      <Figures>
        <Figure label={spend.label} value={formatMoney(figures.spend, market)} note={spend.note(figures, market)} />
        <Figure label={leads.label} value={formatNumber(figures.qualifiedLeads, market)} note={leads.note(figures)} />
        <Figure label={cost.label} value={formatMoney(figures.cost, market)} note={cost.note(figures, market)} />
        <Figure label={roas.label} value={formatTimes(figures.roas, market)} note={roas.note(figures)} />
      </Figures>
      <OutsideNote data={figures} />
    </section>
  )
}
