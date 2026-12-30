export type StageId = 'london' | 'southEast' | 'uk'

interface Stage {
  id: StageId
  name: string
  /** Level in the campaign structure. */
  level: 'Local' | 'Regional' | 'National'
  /** One-line scope of the stage. */
  scope: string
  description: string
  /** Full "Move on when" condition. */
  gate: string
  /** Short gate shown with the campaign structure; London has none. */
  gateSummary?: string
  points: readonly string[]
  status: 'Not started'
}

export const stages: readonly Stage[] = [
  {
    id: 'london',
    name: 'London',
    level: 'Local',
    scope: 'Confirm boroughs and actual service area',
    description:
      'Confirm included boroughs and actual service area. Separate reporting, location creative, broad eligible audience initially.',
    gate: 'Reliable tracking + qualified leads within the agreed acquisition ceiling across two complete reporting periods.',
    points: ['Separate local reporting', 'Location-specific creative', 'Broad eligible audience initially'],
    status: 'Not started',
  },
  {
    id: 'southEast',
    name: 'South East',
    level: 'Regional',
    scope: 'Proposed; exclude London where supported',
    description: 'Proposed, not confirmed. Exclude London where supported; keep London performance visible.',
    gate: 'Sufficient qualified demand, manageable sales capacity, and acceptable acquisition cost.',
    gateSummary: 'Qualified demand, sales capacity, acceptable cost',
    points: ['Separate geographic test', 'Keep London performance visible'],
    status: 'Not started',
  },
  {
    id: 'uk',
    name: 'Rest of the UK',
    level: 'National',
    scope: 'Conditional: remaining UK markets',
    description: 'Remaining UK markets. Separate expansion allocation and avoid unnecessary geographic overlap.',
    gate: 'Regional economics remain viable; sales and revenue attribution are sufficiently mature.',
    gateSummary: 'Viable regional economics and mature attribution',
    points: ['Separate expansion allocation', 'Avoid unnecessary overlap'],
    status: 'Not started',
  },
]

export const stageText = {
  selectorLabel: 'When to expand',
  gateLabel: 'Move on when',
  gateMark: 'Gate',
  mapLabel: {
    london: 'Dot map of the United Kingdom with London highlighted as the first launch stage.',
    southEast:
      'Dot map of the United Kingdom with London and the South East highlighted as the second, proposed stage.',
    uk: 'Dot map of the whole United Kingdom highlighted as the third, conditional stage.',
  } satisfies Record<StageId, string>,
} as const

export const campaignStructure = {
  objective: 'One objective aligned to the real lead / booking flow.',
  notes: [
    {
      title: 'No customer-list upload',
      body: 'Not without legal basis. Exclude existing clients where supported.',
      caution: true,
    },
    {
      title: 'Automation selectively',
      body: 'Review eligible Advantage+ placement previews and controls; preserve geographic comparisons and agreed spend constraints.',
      caution: false,
    },
    {
      title: 'Audience and retargeting',
      body: 'Compare broad local targeting with one hypothesis only when spend supports it. Interests/job roles do not guarantee business-owner identification; retarget only with usable audience size and consent.',
      caution: false,
    },
  ],
} as const
