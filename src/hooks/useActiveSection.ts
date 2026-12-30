import { useEffect, useState } from 'react'

/** The last section to have reached the upper third of the viewport, or the final one at page end. */
export function useActiveSection<T extends string>(ids: readonly T[]): T {
  const [active, setActive] = useState<T>(ids[0])

  useEffect(() => {
    const inBand = new Set<string>()
    let atEnd = false
    let current = ids[0]

    const update = () => {
      current = atEnd ? ids[ids.length - 1] : (ids.filter((id) => inBand.has(id)).pop() ?? current)
      setActive(current)
    }

    const band = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id)
          else inBand.delete(entry.target.id)
        }
        update()
      },
      { rootMargin: '0px 0px -65% 0px' },
    )
    for (const id of ids) {
      const element = document.getElementById(id)
      if (element) band.observe(element)
    }

    const footer = document.querySelector('footer')
    const end = new IntersectionObserver(
      ([entry]) => {
        atEnd = entry.intersectionRatio >= 0.99 && window.scrollY > 0
        update()
      },
      { threshold: [0, 0.99] },
    )
    if (footer) end.observe(footer)

    return () => {
      band.disconnect()
      end.disconnect()
    }
  }, [ids])

  return active
}
