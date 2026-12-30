/** Every section in page order: `label` for the rail, `title` for the menu and section heading. */
export const sections = {
  overview: { label: 'Overview', title: 'Overview' },
  prerequisites: { label: 'Setup', title: 'Launch prerequisites' },
  campaigns: { label: 'Strategy', title: 'Campaign structure and geography' },
  calendar: { label: 'Calendar', title: 'Four-week content and ad calendar' },
  creative: { label: 'Creative', title: 'Initial creative brief' },
  budget: { label: 'Budget', title: 'Budget and optimisation rules' },
  reports: { label: 'Report', title: 'Weekly report template' },
  handover: { label: 'Handover', title: 'Handover and ongoing execution' },
} as const

export type SectionId = keyof typeof sections

export const navStops = (Object.keys(sections) as SectionId[]).map((id) => ({ id, ...sections[id] }))

export const brand = { name: 'AdScope', tagline: 'First-month launch plan' } as const

export const planStatus = 'Draft, not live'

export const navText = {
  navLabel: 'Main navigation',
  skip: 'Skip to content',
  openMenu: 'Open navigation menu',
  closeMenu: 'Close navigation menu',
  toDark: 'Switch to dark theme',
  toLight: 'Switch to light theme',
} as const
