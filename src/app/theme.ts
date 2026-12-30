import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

/** index.html reads the same key before the first paint. */
const KEY = 'catchment.theme'

const current = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

function apply(theme: Theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  const page = getComputedStyle(root).getPropertyValue('--page').trim()
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', page)
}

const stored = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/** Follows the device until the reader chooses. */
export function useTheme() {
  const [theme, setTheme] = useState(current)

  useEffect(() => apply(theme), [theme])

  useEffect(() => {
    const dark = window.matchMedia('(prefers-color-scheme: dark)')
    const follow = () => {
      if (!stored()) setTheme(dark.matches ? 'dark' : 'light')
    }
    dark.addEventListener('change', follow)
    return () => dark.removeEventListener('change', follow)
  }, [])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Blocked storage: the choice lasts until the page closes.
    }
    setTheme(next)
  }

  return { theme, toggle }
}
