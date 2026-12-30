interface ReportRow {
  metric: string
  current: string
  prior: string
  interpretation: string
}

const row = (metric: string, interpretation: string): ReportRow => ({
  metric,
  current: 'Pending',
  prior: 'Pending',
  interpretation,
})

export const reportRows: readonly ReportRow[] = [
  row('Spend / approved ceiling', 'Pacing; ceiling pending approval.'),
  row('Reach / impressions / frequency', 'Awareness proxies; not proof of brand lift.'),
  row('Engagement / link CTR', 'Specify the engagement-rate denominator.'),
  row('Landing-page views / conversion rate', 'State the conversion denominator.'),
  row('Leads / qualified leads', 'Include the agreed qualification definition.'),
  row('Cost per qualified lead', 'Main early efficiency measure.'),
  row('Booked calls / attended calls', 'Sales-process health.'),
  row('Sales / attributed revenue / ROAS', 'Mark pending revenue; never invent ROAS.'),
]

export const reportColumns = ['Metric', 'This week', 'Prior week', 'Interpretation'] as const

export const reportMeta = ['Period: [dates]', 'Geography: [market]', 'Attribution setting: [window/source]'] as const

export const reportControls = {
  searchLabel: 'Find a metric',
  searchPlaceholder: 'Find a metric...',
  noMatches: 'No metric matches that search.',
  clear: 'Clear search',
  count: (shown: number, total: number) => `${shown} of ${total} metrics shown`,
  download: 'Download CSV template',
  csvFilename: 'weekly-report-template.csv',
} as const

export const reportSummary = {
  title: 'Summary',
  body: 'Three observations, two next actions, one decision needing approval.',
  note: 'Break down by geography and creative where sample size permits. Reconcile Meta attribution with CRM and distinguish platform-attributed from verified revenue; neither proves incrementality.',
} as const
