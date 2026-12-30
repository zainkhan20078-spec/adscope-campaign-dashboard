export const budgetText = {
  description: 'Agree the limits before any money is spent.',
  noControl: 'Catchment does not control or monitor ad spend. Set the same limits in Meta Ads Manager.',
  limitsTitle: 'Limits',
  ceilingGuidance:
    'Agree the total media ceiling, the most that can be spent in a day, and who may change either, in writing.',
  targetGuidance: 'Agree acceptable acquisition costs first. Pause and scale decisions depend on them.',
  fields: {
    ceiling: { label: 'Total spend ceiling', hint: 'Media spend for the whole 28 days.' },
    dailyCap: { label: 'Daily cap', hint: 'The most that may be spent in one day.' },
    target: { label: 'Target cost per qualified lead', hint: '' },
    maxAcquisition: { label: 'Maximum acquisition cost', hint: 'The most one new customer may cost in ad spend.' },
    mainShare: { label: 'Main test share', hint: 'The rest goes to one challenger. Blank returns to 80.' },
  },
  perCity: 'Average for each start city',
  perCityValue: (total: string, daily: string) => `${total} over 28 days, ${daily} a day`,
  perCityWorking: (ceiling: string, cities: number) => `${ceiling} ÷ ${cities} ${cities === 1 ? 'city' : 'cities'}, then ÷ 28 days. Arithmetic, not a forecast or a split Meta will follow.`,
  perCityWarning: 'A small budget spread over many cities may teach you little from any one of them. Fewer cities put more behind each.',
  splitGuidance:
    'Treat 80% principal test and 20% challenger as provisional, only if the budget supports it. With a small budget, test one thing at a time.',
  consequencesTitle: 'What these limits mean',
  consequencesNote: 'Arithmetic on your inputs, not a forecast of results.',
  consequences: {
    average: 'Average per day over 28 days',
    cap: 'Daily cap over 28 days',
    split: 'Main test and challenger',
    leads: 'Qualified leads at exactly the target cost',
    rate: 'Lead-to-sale rate needed',
    investigate: 'Spend that triggers an investigation',
  },
  unknown: 'Not calculated',
  capExceeds: 'Could exceed the ceiling',
  capWithin: 'Within the ceiling at the full cap',
  acquisitionGuidance:
    'Compare observed lead-to-sale rates with the acquisition ceiling, allowing for delivery costs, margins, refunds and other marketing.',
  diagnostic:
    'After allowing for delay, spending twice the target cost per qualified lead without one is a reason to investigate. It is not statistical proof of failure.',
  pacingTitle: 'Spend so far',
  meterLabel: 'Spend against ceiling',
  paceMarker: 'Line: even pace today,',
  noSpend: 'No spend is recorded yet. Pacing appears once a weekly report includes it.',
  addReport: 'Go to Reports',
  noCeiling: 'Enter a spend ceiling above to compare recorded spend with it.',
  rulesTitle: 'Rules for spending',
  rules: [
    'Do not spend on retargeting until audience size and consent support it.',
    'Get approval before raising total spend or adding an area.',
    'Keep any reallocation inside the approved ceiling and move it to qualified conversions and confirmed sales, not cheap engagement.',
  ],
  cadenceTitle: 'While ads are running',
  cadence: [
    {
      when: 'Every business day',
      what: 'Check delivery, broken links, rejected ads, tracking, pacing and lead routing.',
    },
    {
      when: 'Twice weekly',
      what: 'Review creative and audience tests, allowing for the sales cycle and reporting delay. Do not pick winners from clicks alone.',
    },
    {
      when: 'Pause at once',
      what: 'Broken tracking or checkout, misleading creative, unsafe comments or spend outside approved limits.',
    },
    {
      when: 'Every change',
      what: 'Write it down. If results weaken, return to the last allocation that worked and check creative, offer, tracking and follow-up.',
    },
  ],
  formulasTitle: 'Formulas',
  formulaColumns: { measure: 'Measure', formula: 'Formula', note: 'Note' },
} as const
