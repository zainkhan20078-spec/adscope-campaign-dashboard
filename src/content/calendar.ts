import type { PostFilter } from '../domain/schedule.ts'
import type { PostStatus, SlotId, WeekNumber } from '../domain/plan.ts'

export const calendarText = {
  inEnglish: 'In English',
  languageLabel: 'Sample language',
  languageHint: 'Changes the suggestions and sample ads you have not edited. Your own wording stays as it is.',
  description:
    'Three posts a week for four weeks, with a paid action from the same theme. The suggestions are written for a local ads service: adapt them for another kind of business.',
  checkBeforeLive: 'Confirm the claim, destination, owner, approval and publishing date before this goes live.',
  notAnApproval: 'The status is your own note. Choosing one does not obtain or record anyone’s approval.',
  publishing:
    'Schedule organic posts and Reels in Meta Business Suite. Build paid campaigns, targeting, budgets, experiments and schedules in Meta Ads Manager.',
  rights: 'Label illustrative examples, use licensed or original assets, imply no evidence you do not have and never impersonate customers.',
  workflow: [
    'Draft, with AI help if useful',
    'Check facts and claims',
    'Make or edit visuals',
    'Review for brand and accessibility',
    'Check asset rights',
    'Approve',
    'Publish or schedule',
    'Measure',
  ],
  formats: ['4:5 feed', '9:16 Stories and Reels', 'Safe areas', 'Captions', 'Key message without sound'],
  noLaunchDate: 'Set a launch date to put real dates on the plan and see what is overdue. Until then it runs as weeks 1 to 4.',
  checkWentOut: 'Check it went out and mark it published',
  noOwner: 'No owner',
  noText: 'No text yet',
} as const

export const slotDetails: Record<SlotId, { day: string; format: string }> = {
  mon: { day: 'Monday', format: 'Image' },
  wed: { day: 'Wednesday', format: 'Video or Reel' },
  fri: { day: 'Friday', format: 'Carousel' },
  paid: { day: 'Paid', format: 'Paid action' },
}

export const weekThemes: Record<WeekNumber, string> = {
  1: 'Introduce',
  2: 'Educate',
  3: 'Build trust',
  4: 'Invite action',
}

export const statusNames: Record<PostStatus, string> = {
  idea: 'Idea',
  drafted: 'Drafted',
  approved: 'Approved',
  scheduled: 'Scheduled',
  published: 'Published',
}

export const filterNames: Record<PostFilter, string> = { all: 'All', ...statusNames, overdue: 'Date passed' }

export const liveChecks = {
  claim: { label: 'Claim', ask: 'Every claim is true and can be shown if asked.' },
  destination: { label: 'Destination', ask: 'The link, form or message opens the right place on a phone.' },
  owner: { label: 'Owner', ask: 'One named person is responsible for this post.' },
  approval: { label: 'Approval', ask: 'The person who approves has seen this final version.' },
  date: { label: 'Date', ask: 'The publishing date still suits the offer and availability.' },
} as const
