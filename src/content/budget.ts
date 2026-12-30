export const budgetIntro =
  'Budget and numeric thresholds are pending approval; this prototype does not control or monitor ad spend.'

interface Split {
  title: string
  parts: readonly { share: number; label: string }[]
}

interface Column {
  title: string
  items: readonly { text: string; split?: Split }[]
}

export const beforeLaunch: Column = {
  title: 'Before launch',
  items: [
    { text: 'Agree the total media ceiling, maximum daily exposure, and written authority for changes.' },
    {
      text: '80% principal conversion test / 20% challenger is provisional, only if the agreed budget is sufficient. With a small budget, test sequentially.',
      split: {
        title: 'Provisional split',
        parts: [
          { share: 80, label: 'principal conversion test' },
          { share: 20, label: 'challenger' },
        ],
      },
    },
    { text: 'Do not allocate to retargeting until audience size and consent support it.' },
    { text: 'Set numeric pause and scale thresholds only after agreeing acceptable acquisition costs.' },
  ],
}

export const cadence: Column = {
  title: 'Operating cadence',
  items: [
    { text: 'Each working day: check delivery, broken links, rejected ads, tracking, pacing, and lead routing.' },
    { text: 'Twice weekly: review creative and audience tests; allow for the sales cycle and conversion reporting delay. Do not choose winners from clicks alone.' },
    { text: 'Pause for broken tracking/checkout, misleading creative, unsafe comments, or spend outside approved limits.' },
    { text: 'Document changes; require approval for total-spend increases or a new geographic stage. If performance weakens, return to the last viable allocation and inspect creative, offer, tracking, and follow-up.' },
  ],
}

export const diagnostic = {
  title: 'Diagnostic only',
  body: 'After allowing for lag, spending 2× the agreed target cost per qualified lead without a qualified lead triggers investigation; it is not statistical proof of failure. Reallocate within the approved ceiling toward qualified conversions and confirmed sales, not cheap engagement.',
} as const

interface Formula {
  term: string
  numerator: string
  denominator: string
  caveat?: string
}

export const formulas: readonly Formula[] = [
  { term: 'Qualified-lead cost', numerator: 'spend', denominator: 'qualified leads' },
  { term: 'Customer acquisition cost', numerator: 'spend', denominator: 'attributed new customers' },
  { term: 'Revenue ROAS', numerator: 'attributed revenue', denominator: 'ad spend', caveat: 'not profit' },
]

export const formulaNote =
  'Use observed lead-to-sale rates against the agreed customer acquisition ceiling; account for service delivery costs, margins, refunds, and other marketing costs.'
