import { Status, type Tone } from '../../components/ui'
import { Gloss } from '../../components/Gloss'
import { calendarText, slotDetails, statusNames } from '../../content/calendar'
import { sampleFor, shownText } from '../../domain/market'
import { formatDate } from '../../domain/dates'
import type { Plan, Post, SlotId } from '../../domain/plan'
import type { Due, ScheduledPost } from '../../domain/schedule'

export function statusLook(post: Post, due: Due): { tone: Tone; words: string } {
  const name = statusNames[post.status]
  if (due === 'overdue') {
    return post.status === 'scheduled'
      ? { tone: 'warn', words: calendarText.checkWentOut }
      : { tone: 'bad', words: `Date passed, ${name.toLowerCase()}` }
  }
  if (due === 'today') return { tone: 'warn', words: `Due today, ${name.toLowerCase()}` }
  return { tone: post.status === 'published' ? 'good' : 'neutral', words: name }
}

export function PostCard({ plan, scheduled, onOpen }: { plan: Plan; scheduled: ScheduledPost; onOpen: () => void }) {
  const post = plan.posts[scheduled.id]
  const sample = sampleFor(plan)
  const { day, format } = slotDetails[scheduled.id.split('-')[1] as SlotId]
  const look = statusLook(post, scheduled.due)
  const shown = shownText(plan, post.text, sample.copy.calendar[scheduled.id], sample.gloss?.calendar[scheduled.id])
  const { text } = shown

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className="flex w-full min-w-0 flex-col items-stretch gap-2 p-3 text-left hover:bg-chrome focus-visible:-outline-offset-2"
    >
      <span className="flex flex-wrap items-baseline justify-between gap-x-2 text-small">
        <span className="font-semibold tabular-nums">{scheduled.date ? formatDate(scheduled.date, plan.market, 'weekday') : day}</span>
        <span className="text-muted">{format}</span>
      </span>
      <span className="flex grow flex-col gap-1">
        <span
          lang={shown.lang}
          className={`line-clamp-3 wrap-break-word ${text.trim() ? '' : 'text-muted'}`}
        >
          {text.trim() || calendarText.noText}
        </span>
        <Gloss text={shown.meaning} className="line-clamp-3" />
      </span>
      <span className="flex flex-wrap items-center justify-between gap-x-3 text-small">
        <Status tone={look.tone}>{look.words}</Status>
        <span className="min-w-0 truncate text-muted">
          <span className="sr-only">Owner: </span>
          {post.owner.trim() || calendarText.noOwner}
        </span>
      </span>
    </button>
  )
}
