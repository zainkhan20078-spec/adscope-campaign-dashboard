import { useEffect, useRef, useState } from 'react'
import { LanguagePicker } from '../components/LanguagePicker'
import { LaunchDateField } from '../components/LaunchDateField'
import { View } from '../components/View'
import { SegmentedControl, Status } from '../components/ui'
import { calendarText, filterNames, weekThemes } from '../content/calendar'
import { formatDate } from '../domain/dates'
import { POST_STATUSES, SLOT_IDS, WEEK_NUMBERS, type PostId } from '../domain/plan'
import { currentPlanWeek, matchesFilter, postCounts, schedule, weekSpan, type PostFilter } from '../domain/schedule'
import { usePlan } from '../state/PlanProvider'
import { useToday } from '../state/useToday'
import { Guidance } from './calendar/Guidance'
import { PostCard } from './calendar/PostCard'
import { PostDialog } from './calendar/PostDialog'

const FILTERS: readonly PostFilter[] = ['all', ...POST_STATUSES, 'overdue']

export function Calendar() {
  const { plan } = usePlan()
  const today = useToday()
  const [filter, setFilter] = useState<PostFilter>('all')
  const [open, setOpen] = useState<PostId | null>(null)
  // The post last opened stays in view even if its new status no longer matches, so focus has somewhere to return.
  const [kept, setKept] = useState<PostId | null>(null)
  const summary = useRef<HTMLParagraphElement>(null)

  // Another tab may replace the plan under an open post, which would then be a different post.
  useEffect(() => setOpen(null), [plan.id])

  const posts = schedule(plan, today)
  const counts = postCounts(plan, today)
  const thisWeek = currentPlanWeek(plan.launchDate, today)
  const shown = (id: PostId) => id === kept || matchesFilter(filter, plan.posts[id].status, posts[id].due)

  return (
    <View title="Calendar" description={calendarText.description}>
      <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-4">
        <LaunchDateField
          label="Launch date"
          hint={plan.launchDate ? 'Week 1 starts on this Monday.' : calendarText.noLaunchDate}
          className="w-full max-w-80"
        />
        <div className="min-w-0">
          <SegmentedControl
            label="Show by status"
            value={filter}
            onChange={(next) => {
              setFilter(next)
              setKept(null)
            }}
            options={FILTERS.filter((f) => f !== 'overdue' || plan.launchDate).map((f) => ({
              value: f,
              label: `${filterNames[f]} ${counts[f]}`,
            }))}
          />
          <p ref={summary} aria-live="polite" className="mt-1 text-small text-muted">
            {filter === 'all'
              ? `${counts.published} of ${counts.all} published${counts.overdue ? `, ${counts.overdue} past ${counts.overdue === 1 ? 'its' : 'their'} date` : ''}.`
              : `Showing ${counts[filter]} of ${counts.all}.`}
          </p>
        </div>
      </div>

      <LanguagePicker />

      <div className="@container -mt-4 flex flex-col gap-8">
        {WEEK_NUMBERS.map((week) => {
          const ids = SLOT_IDS.map((slot): PostId => `w${week}-${slot}`)
          const any = ids.some(shown)
          const span = plan.launchDate ? weekSpan(plan.launchDate, week) : null
          const current = week === thisWeek
          return (
            <section key={week} aria-labelledby={`week-${week}`} className={any ? undefined : '@max-4xl:hidden'}>
              <div className="mb-2 flex flex-wrap items-baseline gap-x-3">
                <h2 id={`week-${week}`} className="text-section font-semibold">
                  Week {week}: {weekThemes[week]}
                </h2>
                {span && (
                  <p className="text-muted tabular-nums">
                    {formatDate(span[0], plan.market)} to {formatDate(span[1], plan.market)}
                  </p>
                )}
                {current && <p className="font-semibold text-accent">This week</p>}
                {!any && <Status tone="neutral">Nothing matches</Status>}
              </div>
              <ul
                className={`grid gap-px overflow-hidden rounded-panel border bg-line @2xl:grid-cols-2 @4xl:grid-cols-4 ${current ? 'border-accent' : 'border-line'}`}
              >
                {ids.map((id) => (
                  <li key={id} className={shown(id) ? 'flex bg-page' : 'bg-page @max-4xl:hidden'}>
                    {shown(id) && (
                      <PostCard
                        plan={plan}
                        scheduled={posts[id]}
                        onOpen={() => {
                          setKept(id)
                          setOpen(id)
                        }}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <Guidance />

      {open && (
        <PostDialog
          id={open}
          date={posts[open].date}
          due={posts[open].due}
          onClose={() => setOpen(null)}
        />
      )}
    </View>
  )
}
