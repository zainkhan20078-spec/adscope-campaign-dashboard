export const ROUTES = [
  { id: 'overview', title: 'Overview', href: '#/overview' },
  { id: 'setup', title: 'Setup', href: '#/setup' },
  { id: 'areas', title: 'Areas', href: '#/areas' },
  { id: 'budget', title: 'Budget', href: '#/budget' },
  { id: 'calendar', title: 'Calendar', href: '#/calendar' },
  { id: 'creative', title: 'Creative', href: '#/creative' },
  { id: 'reports', title: 'Reports', href: '#/reports' },
] as const

export type RouteId = (typeof ROUTES)[number]['id']

/** Anything after "?" is left to the view. Unknown addresses show the overview. */
export function parseRoute(hash: string): RouteId {
  const path = hash.replace(/^#\/?/, '').split('?')[0]
  return ROUTES.find((route) => route.id === path)?.id ?? 'overview'
}
