import { useRef, useState } from 'react'
import { Gloss } from '../../components/Gloss'
import { LanguagePicker } from '../../components/LanguagePicker'
import { Button, CopyIcon, Status, TextField } from '../../components/ui'
import { Section } from '../../components/View'
import { copyBlocks, creativeText } from '../../content/creative'
import { sampleFor, shownText } from '../../domain/market'
import { usePlan } from '../../state/PlanProvider'

function CopyBlock({ block }: { block: (typeof copyBlocks)[number] }) {
  const { plan, setAdText } = usePlan()
  const { id, label, rows } = block
  const language = sampleFor(plan)
  const sample = language.copy.ad[id]
  const { text, edited, lang, meaning } = shownText(plan, plan.adCopy[id], sample, language.gloss?.ad[id])
  const [outcome, setOutcome] = useState<'copied' | 'blocked' | null>(null)
  const root = useRef<HTMLLIElement>(null)
  const field = () => root.current!.querySelector('textarea')!

  const copy = async () => {
    setOutcome(null)
    try {
      await navigator.clipboard.writeText(text)
      setOutcome('copied')
    } catch {
      // Leave the text selected, so the keyboard shortcut finishes the job.
      field().select()
      setOutcome('blocked')
    }
  }

  return (
    <li ref={root} className="py-3">
      <TextField
        label={label}
        rows={rows}
        lang={lang}
        value={text}
        onChange={(next) => {
          setOutcome(null)
          setAdText(id, next === sample ? null : next)
        }}
        hint={
          <>
            {edited ? creativeText.edited : creativeText.sample}
            {id === 'cta' && <span className="block">{creativeText.ctaHint}</span>}
          </>
        }
      />
      <Gloss text={meaning} className="mt-1" />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button icon={<CopyIcon />} onClick={copy} disabled={!text.trim()}>
          {creativeText.copy}
          <span className="sr-only"> {label.toLowerCase()}</span>
        </Button>
        {edited && (
          <Button
            onClick={() => {
              setAdText(id, null)
              field().focus()
            }}
          >
            {creativeText.restore}
            <span className="sr-only">, {label.toLowerCase()}</span>
          </Button>
        )}
        <p role="status" className="text-small">
          {outcome === 'copied' && <Status tone="good">{creativeText.copied}</Status>}
          {outcome === 'blocked' && <Status tone="warn">{creativeText.copyBlocked}</Status>}
          {!text.trim() && creativeText.emptyCopy}
        </p>
      </div>
    </li>
  )
}

export function CopyBlocks() {
  return (
    <Section title={creativeText.copyTitle}>
      <div className="mb-3 empty:hidden">
        <LanguagePicker />
      </div>
      <ul className="max-w-3xl divide-y divide-line border-y border-line">
        {copyBlocks.map((block) => (
          <CopyBlock key={block.id} block={block} />
        ))}
      </ul>
    </Section>
  )
}
