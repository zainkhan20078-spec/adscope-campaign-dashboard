type SlotId = 'mon' | 'wed' | 'fri' | 'paid'

export interface Slot {
  id: SlotId
  day: string
  /** Post format; the paid column has none. */
  format?: string
}

export interface CalendarWeek {
  number: 1 | 2 | 3 | 4
  theme: string
  entries: Record<SlotId, string>
}

export const calendarIntro =
  'Suggested organic cadence: three posts weekly, with paid variants from the same themes.'

export const calendarDates = 'Dates assigned after kickoff'
export const weekColumn = 'Week'

export const slots: readonly Slot[] = [
  { id: 'mon', day: 'Mon', format: 'Image' },
  { id: 'wed', day: 'Wed', format: 'Video/Reel' },
  { id: 'fri', day: 'Fri', format: 'Carousel' },
  { id: 'paid', day: 'Paid action' },
]

export const weeks: readonly CalendarWeek[] = [
  {
    number: 1,
    theme: 'Introduce',
    entries: {
      mon: '“London first. Your next customers next.”',
      wed: '15–25s: AI-assisted ad management with human review',
      fri: '“From brief to booked call”: offer, creative, targeting, measurement, optimisation',
      paid: 'Launch two concepts against one agreed conversion goal',
    },
  },
  {
    number: 2,
    theme: 'Educate',
    entries: {
      mon: '“More clicks aren’t the same as better leads.”',
      wed: 'Sample creative revision; label illustrative',
      fri: 'Five things to check before spending on local ads',
      paid: 'Review funnel and lead quality; test one opening hook',
    },
  },
  {
    number: 3,
    theme: 'Build trust',
    entries: {
      mon: 'Explain the weekly reporting promise',
      wed: 'Authorised workflow walkthrough; expose no account data',
      fri: 'What a useful weekly report includes',
      paid: 'Replace weak creative with adequate evidence; test form/landing-page improvement',
    },
  },
  {
    number: 4,
    theme: 'Invite action',
    entries: {
      mon: 'Discovery-call invitation with verified offer',
      wed: 'Answer one real customer objection',
      fri: 'London-to-UK approach without promises',
      paid: 'Assess expansion readiness; keep London-only if economics are not established',
    },
  },
]

export const cellText = { idle: 'Select to review', selected: 'Selected for review' } as const

export const planningNote = {
  title: 'Planning note',
  body: 'Confirm the claim, destination, owner, approval, and publishing date before this idea goes live. Dates are assigned after kickoff.',
} as const

export const workflow = {
  title: 'Workflow',
  steps: [
    'AI draft',
    'Check facts and claims',
    'Create/edit visuals',
    'Human brand/accessibility review',
    'Check asset rights',
    'Approve',
    'Publish/schedule',
    'Measure',
  ],
  rules: 'Label illustrative examples; use licensed/original assets, do not imply fabricated evidence, and never impersonate customers.',
  formats: ['4:5 feed', '9:16 Stories/Reels', 'Safe areas', 'Captions', 'Key message without sound'],
} as const

export const publishingNote =
  'Schedule supported organic posts/Reels in Meta Business Suite. Build paid campaigns, targeting, budgets, experiments, and delivery schedules in Meta Ads Manager; Business Suite is not a substitute for paid-ad setup.'
