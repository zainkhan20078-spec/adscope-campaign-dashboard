import { useCallback, useState, type ComponentType, type ReactNode } from 'react'
import {
  AreasIcon,
  BudgetIcon,
  Button,
  CalendarIcon,
  CloseIcon,
  CreativeIcon,
  cx,
  DownloadIcon,
  IconButton,
  Menu,
  MenuIcon,
  MoonIcon,
  OverviewIcon,
  ReportsIcon,
  SetupIcon,
  SunIcon,
  Toast,
  WarnIcon,
  type IconProps,
} from '../components/ui'
import { useModal } from '../components/ui/Dialog'
import { CountrySelect } from '../components/CountrySelect'
import { LaunchMoveDialog } from '../components/LaunchDateField'
import { markets } from '../content/markets'
import { dateRange, localIsoDate } from '../domain/dates'
import { downloadFile } from '../lib/download'
import { usePlan } from '../state/PlanProvider'
import { Logo } from './Logo'
import { usePlanActions } from './PlanActions'
import { ROUTES, type RouteId } from './routes'
import { useTheme } from './theme'

const icons: Record<RouteId, ComponentType<IconProps>> = {
  overview: OverviewIcon,
  setup: SetupIcon,
  areas: AreasIcon,
  budget: BudgetIcon,
  calendar: CalendarIcon,
  creative: CreativeIcon,
  reports: ReportsIcon,
}

function Brand() {
  return (
    <a href="#/overview" className="flex items-center gap-2.5 rounded-control text-section font-semibold">
      <Logo />
      Catchment
    </a>
  )
}

function Nav({ route, onNavigate }: { route: RouteId; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main">
      <ul className="space-y-0.5">
        {ROUTES.map(({ id, title, href }) => {
          const Icon = icons[id]
          const here = id === route
          return (
            <li key={id}>
              <a
                href={href}
                aria-current={here ? 'page' : undefined}
                onClick={onNavigate}
                className={cx(
                  'flex min-h-control items-center gap-2.5 rounded-control px-2.5',
                  here ? 'bg-accent-soft font-semibold text-accent' : 'hover:bg-line/50',
                )}
              >
                <Icon />
                {title}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function SaveStatus() {
  const { saveStatus } = usePlan()
  return saveStatus === 'saved' ? (
    <p className="text-small text-muted">Saved in this browser</p>
  ) : (
    <p className="flex items-start gap-1.5 text-small font-semibold text-warn">
      <WarnIcon size={15} className="mt-0.5 shrink-0" />
      Not saved. Export to keep it.
    </p>
  )
}

function Notices() {
  const { notice, dismissNotice, draftDropped } = usePlan()
  const dropped = draftDropped && (
    <div role="alert" className="flex flex-wrap items-center gap-x-4 border-b border-line bg-chrome px-4 py-2 desk:px-8">
      <WarnIcon className="shrink-0 text-warn" />
      <p className="min-w-60 flex-1">
        The plan changed in another tab, so the week you had not saved here was dropped.
      </p>
      <IconButton label="Dismiss" icon={<CloseIcon />} onClick={dismissNotice} />
    </div>
  )
  if (!notice) return dropped || null
  const download = notice.kind === 'unreadable' || notice.kind === 'foreign' || (notice.kind === 'dates' && notice.removed > 0)
  return (
    <div role="alert" className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-line bg-chrome px-4 py-3 desk:px-8">
      <WarnIcon className="mt-0.5 shrink-0 text-warn" />
      <p className="min-w-60 flex-1">
        {notice.kind === 'foreign' ? (
          <>
            <strong className="font-semibold">Another tab saved a plan this page cannot read.</strong> {notice.reason}{' '}
            Nothing here is being saved over it. Reload, or export your work from this page first.
          </>
        ) : notice.kind === 'dates' ? (
          <>
            <strong className="font-semibold">Some saved dates are outside {dateRange(localIsoDate(new Date())).replace('between ', '').replace(' and ', ' to ')}.</strong>{' '}
            {notice.removed > 0 &&
              (notice.backedUp
                ? 'The launch or area-change date was taken out; the original plan is kept in this browser as a backup.'
                : 'The launch or area-change date was taken out. It could not be backed up, so nothing will be saved over it.')}{' '}
            {notice.kept > 0 && 'Weekly records and due dates are all kept. Correct the marked ones in Reports and Setup.'}
          </>
        ) : notice.kind === 'unavailable' ? (
          <>
            <strong className="font-semibold">This browser is blocking storage.</strong> You can use the planner, but
            entries are lost when the page closes. Export the plan to keep it.
          </>
        ) : (
          <>
            <strong className="font-semibold">The saved plan could not be read, so this is a new one.</strong>{' '}
            {notice.reason}{' '}
            {notice.backedUp
              ? 'The old text has been kept in this browser as a backup.'
              : 'It could not be backed up, so nothing will be saved over it. Download it now.'}
          </>
        )}
      </p>
      {download && 'raw' in notice && (
        <Button icon={<DownloadIcon />} onClick={() => downloadFile('catchment-old-plan.txt', notice.raw, 'text/plain')}>
          Download old data
        </Button>
      )}
      <IconButton label="Dismiss" icon={<CloseIcon />} onClick={dismissNotice} />
    </div>
  )
}

export function AppShell({ route, children }: { route: RouteId; children: ReactNode }) {
  const { plan, reset, undo, undoLast, dismissUndo } = usePlan()
  const undoNow = () => {
    const target = undo?.focus
    undoLast()
    // The button goes with the toast, so focus moves to what came back, or to the page heading.
    requestAnimationFrame(() =>
      (
        (target ? document.querySelector<HTMLElement>(target) : null) ??
        document.querySelector<HTMLElement>('#main h1')
      )?.focus(),
    )
  }
  const toast = {
    message: undo?.label ?? null,
    actionLabel: undo?.restore ? 'Undo' : undefined,
    onAction: undoNow,
    onDismiss: () => {
      dismissUndo()
      // The button goes with the message.
      document.querySelector<HTMLElement>('#main h1')?.focus()
    },
    focusKey: undo?.focus ? undo : null,
  }
  const { theme, toggle } = useTheme()
  const { items, elements } = usePlanActions()
  const [menuOpen, setMenuOpen] = useState(false)
  const drawer = useModal(menuOpen)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const themeLabel = theme === 'dark' ? 'Use light theme' : 'Use dark theme'
  const themeIcon = theme === 'dark' ? <SunIcon /> : <MoonIcon />

  return (
    <>
      <a
        href="#main"
        onClick={(event) => {
          // The address belongs to the router, so move focus without changing it.
          event.preventDefault()
          document.getElementById('main')!.focus()
        }}
        className="sr-only z-50 rounded-control bg-ink font-semibold text-page focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <header className="fixed inset-y-0 left-0 hidden w-56 flex-col border-r border-line bg-chrome p-3 desk:flex">
        <div className="px-2 py-2">
          <Brand />
        </div>
        <div className="mt-2 px-1">
          <CountrySelect />
        </div>
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
          <Nav route={route} />
        </div>
        <Toast layout="stacked" {...toast} />
        <div className="space-y-2 border-t border-line pt-3">
          <div className="px-1">
            <SaveStatus />
          </div>
          <div className="flex items-center gap-1">
            <Menu label="Plan" items={items} side="top" className="flex-1" />
            <IconButton label={themeLabel} icon={themeIcon} onClick={toggle} />
          </div>
        </div>
      </header>

      <header className="flex items-center justify-between border-b border-line bg-chrome py-1.5 pr-2 pl-4 desk:hidden">
        <Brand />
        <span className="mr-1 ml-auto text-small text-muted">{markets[plan.market].country}</span>
        <IconButton label="Open menu" icon={<MenuIcon size={22} />} onClick={() => setMenuOpen(true)} aria-haspopup="dialog" />
      </header>
      <dialog
        ref={drawer}
        aria-label="Menu"
        onCancel={(event) => {
          event.preventDefault()
          closeMenu()
        }}
        onClick={(event) => event.target === event.currentTarget && closeMenu()}
        className="m-0 ml-auto h-dvh max-h-none w-72 max-w-[85vw] border-l border-line bg-chrome p-0 text-ink shadow-float"
      >
        <div className="flex min-h-full flex-col gap-4 p-3">
          <div className="flex items-center justify-between pl-2">
            <Brand />
            <IconButton label="Close menu" icon={<CloseIcon />} onClick={closeMenu} />
          </div>
          <div className="px-1">
            <CountrySelect />
          </div>
          <Nav route={route} onNavigate={closeMenu} />
          <ul className="border-t border-line pt-3">
            {[...items, { label: themeLabel, icon: themeIcon, onSelect: toggle }].map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu()
                    item.onSelect()
                  }}
                  className={cx(
                    'flex min-h-control w-full items-center gap-2.5 rounded-control px-2.5 text-left hover:bg-line/50',
                    'danger' in item && item.danger && 'text-bad',
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-auto px-2">
            <SaveStatus />
          </div>
        </div>
      </dialog>

      <div className="desk:pl-56">
        {plan.isExample && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-line bg-accent-soft px-4 py-1 desk:px-8">
            <p>
              <strong className="font-semibold">Example data.</strong>
              <span className="max-sm:sr-only"> {markets[plan.market].example.business.name} and its results are fictional.</span>
            </p>
            <button type="button" onClick={() => reset('Example data cleared')} className="min-h-control rounded-control font-semibold underline underline-offset-3">
              Clear example data
            </button>
          </div>
        )}
        <div className="desk:hidden">
          <Toast layout="bar" {...toast} />
        </div>
        <Notices />
        <main id="main" tabIndex={-1} className="max-w-[75rem] px-4 pt-6 pb-16 outline-none desk:px-8 desk:pt-8">
          {children}
        </main>
      </div>

      {elements}
      <LaunchMoveDialog />
    </>
  )
}
