import { calendarText } from '../content/calendar'
import { cx } from './ui/cx'

/** The English meaning beside a sample written in another language. */
export function Gloss({ text, className }: { text: string | undefined; className?: string }) {
  return (
    text && (
      <span lang="en" className={cx('block text-small text-muted', className)}>
        {calendarText.inEnglish}: {text}
      </span>
    )
  )
}
