export const supply = {
  title: 'Before activation, supply',
  items: [
    'Website/booking URL, brand assets, and accurate business description',
    'Prior 30–90 days of results, if available',
    'Approved budget, reporting day, and approval turnaround',
    'Lead-response owner and escalation rules',
  ],
} as const

export const blueprintNotice = {
  title: 'This is a blueprint, not active service',
  body: 'Persistent monitoring, scheduled publishing and spend changes require an authorised operator or configured automation with appropriate access and safeguards. No unattended execution is established by this plan.',
} as const

export const creativeStatus = {
  ready: 'Creative status: two 4:5 PNG concepts ready for review',
  approval: 'Neither approved; confirm business details and destination before launch',
} as const

interface AdAsset {
  label: string
  src: string
  filename: string
  alt: string
  downloadLabel: string
}

const asset = (name: string) => `${import.meta.env.BASE_URL}creative-assets/${name}`

export const adAssets = {
  title: 'Ready-to-review PNGs',
  size: '1080 x 1350',
  downloadText: 'Download PNG',
  note: 'Draft concepts, not approved ads. Confirm business identity, claims, booking destination, and CTA before publishing.',
  items: [
    {
      label: 'London first',
      src: asset('option-a-london-first.png'),
      filename: 'london-first-ad.png',
      alt: 'Option A ad: London first. Your next customers start with a clear plan.',
      downloadLabel: 'Download PNG, Option A, London first',
    },
    {
      label: 'Clearer decisions',
      src: asset('option-b-clearer-decisions.png'),
      filename: 'clearer-decisions-ad.png',
      alt: 'Option B ad: Local ads. Clearer decisions.',
      downloadLabel: 'Download PNG, Option B, Clearer decisions',
    },
  ] satisfies readonly AdAsset[],
} as const
