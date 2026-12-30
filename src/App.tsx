import { NavRail } from './components/NavRail'
import { navText } from './content/navigation'
import { useTheme } from './hooks/useTheme'
import { Budget } from './sections/Budget'
import { Calendar } from './sections/Calendar'
import { Creative } from './sections/Creative'
import { Footer } from './sections/Footer'
import { Handover } from './sections/Handover'
import { Hero } from './sections/Hero'
import { Report } from './sections/Report'
import { Setup } from './sections/Setup'
import { Strategy } from './sections/Strategy'

export default function App() {
  const { theme, toggleTheme } = useTheme()

  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-control bg-ink font-semibold text-page focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:px-4 focus:py-3"
      >
        {navText.skip}
      </a>
      <NavRail theme={theme} onToggleTheme={toggleTheme} />
      <div className="rail:pl-60">
        <div className="mx-auto max-w-[1240px] px-4 pt-4 sm:px-6 rail:px-10 rail:pt-8">
          <main id="main" tabIndex={-1} className="outline-none">
            <Hero />
            <Setup />
            <Strategy />
            <Calendar />
            <Creative />
            <Budget />
            <Report />
            <Handover />
          </main>
          <Footer />
        </div>
      </div>
    </>
  )
}
