export const creativeText = {
  description:
    'Drafts to approve before any of them run. The sample text and artwork are for a local ads service: put your own words in place of the sample.',
  draftStatus: 'Drafts, not approved ads.',
  draftDetail: 'Confirm business details, claims, booking destination and call to action before publishing.',
  adsTitle: 'Sample artwork',
  artLabels: ['A: map', 'B: headline'],
  dimensions: '1080 × 1350 pixels (4:5), PNG',
  download: 'Download sample PNG',
  fullSize: 'Open at full size',
  copyTitle: 'Ad copy',
  copy: 'Copy',
  sample: 'Sample text. Edit it to suit your business.',
  legalLink: 'Check before you advertise here',
  edited: 'Your text, saved in this plan.',
  restore: 'Restore sample',
  ctaHint: 'Use Book Now if supported; otherwise use an available call to action.',
  emptyCopy: 'Nothing to copy.',
  artworkNote:
    'Sample artwork carrying the Catchment name. Use it as a layout reference; do not publish it as it is for another business.',
  copied: 'Copied.',
  copyBlocked: 'Copying was blocked. The text is selected: press Ctrl+C, or ⌘C on a Mac.',
  videoTitle: 'Video outline',
  videoColumns: { scene: 'Scene', time: 'Time', length: 'Length', script: 'On screen' },
  carouselTitle: 'Carousel frames',
  paletteTitle: 'Palette and type',
  paletteNote: 'Both concepts use Source Sans 3. Concept A adds a map of the country it is written for.',
  paletteColumns: { colour: 'Swatch', value: 'Value', use: 'Used for' },
  rulesTitle: 'Content rules',
  rules: [
    'AI-assisted with human oversight.',
    'No fabricated results or return figures, testimonials or platform endorsements.',
    'AI imagery must not impersonate customers.',
  ],
} as const

export const copyBlocks = [
  { id: 'headline', label: 'Headline', rows: 2 },
  { id: 'body', label: 'Body', rows: 5 },
  { id: 'tagline', label: 'Tagline', rows: 1 },
  { id: 'cta', label: 'Call to action', rows: 1 },
] as const

export const adPalette = [
  { name: 'White', value: '#FFFFFF', use: 'Background' },
  { name: 'Ink', value: '#17202A', use: 'Headlines, text and buttons' },
  { name: 'Magenta', value: '#B0125B', use: 'Boundary, logo and emphasis' },
  { name: 'Water blue', value: '#1F6F9F', use: 'Coastline' },
  { name: 'Pale water blue', value: '#CFE3EF', use: 'Water' },
] as const

export const videoOutline = {
  /** Seconds from the start; each scene begins where the one before ends. */
  scenes: [
    { from: 0, to: 3 },
    { from: 3, to: 10 },
    { from: 10, to: 18 },
    { from: 18, to: 23 },
  ],
  note: 'Do not present illustrative screens as actual client results.',
} as const
