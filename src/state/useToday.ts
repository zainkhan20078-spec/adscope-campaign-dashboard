import { useEffect, useState } from 'react'
import { localIsoDate, type IsoDate } from '../domain/dates.ts'

const read = () => localIsoDate(new Date())

/** Today on the reader's clock, refreshed when they come back to the page. */
export function useToday(): IsoDate {
  const [today, setToday] = useState(read)
  useEffect(() => {
    const refresh = () => setToday(read())
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}
