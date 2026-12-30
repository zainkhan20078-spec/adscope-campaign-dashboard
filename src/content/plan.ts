export const hero = {
  title: 'A smarter first month for local growth',
  lead: 'A practical launch blueprint for Facebook and Instagram: start focused in London, learn from qualified enquiries, and expand only when the evidence supports it.',
  primaryAction: { label: 'See the campaign plan', href: '#campaigns' },
  secondaryAction: { label: 'View launch checklist', href: '#prerequisites' },
} as const

export const facts = [
  { term: 'Primary goal', value: 'Qualified calls', note: 'Agree qualification first' },
  { term: 'Launch market', value: 'London', note: 'Confirm service area' },
  { term: 'Campaign status', value: 'Draft plan', note: 'No ads are live' },
] as const

export const workingAssumption = {
  title: 'Working assumption',
  body: 'This service provides Facebook and Instagram campaign management for local businesses. Confirm the actual business, offer, website, service capacity, customer, fees, and qualification criteria before creative production. English-language ads start in London; South East is proposed and UK expansion depends on results.',
} as const

export const locationNote = {
  title: 'Location is an estimate',
  body: 'Validate targeting controls and lead postcodes before expanding.',
} as const

export const measuresLabel = 'Launch measures'

export const measures = [
  { label: 'Spend against budget', value: 'Pending', note: 'No budget approved or spend recorded' },
  { label: 'Qualified leads', value: 'Pending', note: 'Qualification definition to be agreed' },
  { label: 'Cost per qualified lead', value: 'Pending', note: 'Set allowable cost before launch' },
  { label: 'Booked and attended calls', value: 'Pending', note: 'Populate from CRM after launch' },
] as const

export const footerLines = [
  'AI-Powered Local Ads Manager, first-month launch plan.',
  'English-language campaigns start in London.',
  'Facebook and Instagram via Meta Ads Manager only.',
  'Pixel and CAPI must not bypass consent.',
  '© 2026. Draft for approval.',
] as const
