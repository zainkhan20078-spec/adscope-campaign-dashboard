import { useRef, useState } from 'react'
import { brand, navStops, navText, planStatus, type SectionId } from '../content/navigation'
import { useActiveSection } from '../hooks/useActiveSection'
import { useDismiss } from '../hooks/useDismiss'
import type { Theme } from '../hooks/useTheme'
import { CloseIcon, MenuIcon } from './icons'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

const ids = navStops.map((stop) => stop.id)
const STOP_HEIGHT = 48

interface NavRailProps {
  theme: Theme
  onToggleTheme: () => void
}

function Brand() {
  return (
    <a href="#overview" className="flex min-h-11 items-center gap-3 rounded-control">
      <Logo />
      <span>
        <span className="block type-sub leading-none">{brand.name}</span>
        <span className="mt-1 block type-small leading-tight text-muted">{brand.tagline}</span>
      </span>
    </a>
  )
}

function Status() {
  return (
    <p className="flex items-center gap-2 type-small font-semibold">
      <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full border-2 border-caution" />
      {planStatus}
    </p>
  )
}

/** One line, eight stops. The lime marker slides to the section in view. */
function LineDiagram({ active }: { active: SectionId }) {
  const index = ids.indexOf(active)
  return (
    <ol className="relative">
      <li
        aria-hidden="true"
        className="absolute left-[9px] w-1 bg-ink"
        style={{ top: STOP_HEIGHT / 2, height: STOP_HEIGHT * (navStops.length - 1) }}
      />
      {navStops.map((stop) => {
        const current = stop.id === active
        return (
          <li key={stop.id} style={{ height: STOP_HEIGHT }}>
            <a
              href={`#${stop.id}`}
              aria-current={current ? 'location' : undefined}
              className={`group relative flex h-full items-center gap-4 rounded-control ${
                current ? 'font-bold' : 'text-muted hover:text-ink'
              }`}
            >
              <span className="size-[22px] shrink-0 rounded-full border-4 border-ink bg-page" />
              {stop.label}
            </a>
          </li>
        )
      })}
      <li
        aria-hidden="true"
        className="pointer-events-none absolute left-1 grid size-3.5 place-items-center rounded-full bg-lime transition-transform duration-300"
        style={{ top: (STOP_HEIGHT - 14) / 2, transform: `translateY(${index * STOP_HEIGHT}px)` }}
      >
        <span className="size-1.5 rounded-full bg-on-lime" />
      </li>
    </ol>
  )
}

export function NavRail({ theme, onToggleTheme }: NavRailProps) {
  const active = useActiveSection(ids)
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  useDismiss(open, header, (reason) => {
    setOpen(false)
    if (reason === 'escape') menuButton.current?.focus()
  })

  return (
    <>
      <div className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col overflow-y-auto border-r border-line bg-page px-6 py-7 rail:flex">
        <Brand />
        <nav aria-label={navText.navLabel} className="mt-10 mb-8">
          <LineDiagram active={active} />
        </nav>
        <div className="mt-auto flex flex-col items-start gap-4 border-t border-line pt-5">
          <Status />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>

      <header ref={header} className="sticky top-0 z-20 border-b border-line bg-page rail:hidden">
        <div className="flex min-h-17 items-center justify-between gap-3 px-4 sm:px-6">
          <Brand />
          <div className="flex gap-2">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              ref={menuButton}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? navText.closeMenu : navText.openMenu}
              onClick={() => setOpen((value) => !value)}
              className="grid size-11 place-items-center rounded-control border border-control hover:border-ink"
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
        <nav
          id="site-menu"
          aria-label={navText.navLabel}
          hidden={!open}
          className="max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-line px-4 pt-2 pb-4 sm:px-6"
        >
          <ul>
            {navStops.map((stop) => (
              <li key={stop.id}>
                <a
                  href={`#${stop.id}`}
                  aria-current={stop.id === active ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                  className="group flex min-h-12 items-center gap-3 rounded-control aria-[current]:font-bold"
                >
                  <span className="grid size-4 shrink-0 place-items-center rounded-full border-[3px] border-ink group-aria-[current]:bg-lime">
                    <span className="hidden size-1 rounded-full bg-on-lime group-aria-[current]:block" />
                  </span>
                  {stop.title}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-line pt-4">
            <Status />
          </div>
        </nav>
      </header>
    </>
  )
}
