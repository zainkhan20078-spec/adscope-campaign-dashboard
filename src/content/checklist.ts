interface ChecklistItem {
  id: string
  title: string
  detail: string
}

export const checklistIntro =
  'Mark items as ready for your own reference. Least-privilege access and 2FA apply.'

export const checklistCountLabel = 'marked locally'

export const checklist: readonly ChecklistItem[] = [
  {
    id: 'offer',
    title: 'Offer, customer and sales process confirmed',
    detail: 'Business name, target customer, service capacity, fees, qualification criteria, and sales process signed off.',
  },
  {
    id: 'budget',
    title: 'Budget and authority agreed',
    detail: 'Monthly media ceiling, management/production costs, allowable qualified-lead cost, customer acquisition ceiling, daily cap, and written change authority.',
  },
  {
    id: 'access',
    title: 'Role-based Meta access granted',
    detail: 'Business portfolio, Page, Instagram, ad account, and relevant dataset. Least privilege, 2FA; never share passwords.',
  },
  {
    id: 'audit',
    title: 'Account and policy audit complete',
    detail: 'Prior results, account health, billing, assets, and applicable special ad category restrictions checked.',
  },
  {
    id: 'booking',
    title: 'Booking page and consent verified',
    detail: 'Booking page and mobile experience, privacy notice, tracking consent, and UTM consistency checked.',
  },
  {
    id: 'tracking',
    title: 'Tracking events tested',
    detail: 'Pixel and Conversions API as appropriate; deduplicate and test lead/booking events without bypassing consent.',
  },
  {
    id: 'crm',
    title: 'CRM / lead register ready',
    detail: 'Record source, qualification, booked and attended calls, sale, revenue, and refunds.',
  },
  {
    id: 'approval',
    title: 'Creative and delivery approved',
    detail: 'Copy, visuals, destination URLs, targeting, and spending limits approved before launch.',
  },
]

export const checklistFootnote =
  'Checklist marks are local to this page and are not saved as approvals. Monitoring requires an authorised operator.'

export const activation = {
  title: 'Activation status',
  draft: {
    title: 'Draft for approval',
    body: 'No ads have been published, scheduled, or funded. Approve the offer, access, tracking, creative, and spend limits before activation.',
  },
  notes: [
    'Dashboard controls are a local prototype only. It does not connect to Meta, a CRM, tracking, or a persistent monitoring service.',
    'Every checkbox here is a local planning mark, not evidence that a prerequisite has been completed or approved.',
    'Persistent monitoring and campaign changes require an authorised operator or appropriately configured automation with safeguards.',
  ],
} as const
