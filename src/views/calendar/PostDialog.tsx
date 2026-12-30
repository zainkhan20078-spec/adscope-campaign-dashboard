import { useRef } from 'react'
import { Gloss } from '../../components/Gloss'
import { Button, Dialog, SelectField, Status, TextField } from '../../components/ui'
import { calendarText, liveChecks, slotDetails, statusNames, weekThemes } from '../../content/calendar'
import { sampleFor, shownText } from '../../domain/market'
import { formatDate, type IsoDate } from '../../domain/dates'
import { POST_STATUSES, type PostId, type SlotId, type WeekNumber } from '../../domain/plan'
import type { Due } from '../../domain/schedule'
import { usePlan } from '../../state/PlanProvider'
import { statusLook } from './PostCard'

export function PostDialog({ id, date, due, onClose }: { id: PostId; date: IsoDate | null; due: Due; onClose: () => void }) {
  const { plan, updatePost, setPostText } = usePlan()
  const form = useRef<HTMLDivElement>(null)
  const post = plan.posts[id]
  const [weekPart, slot] = id.slice(1).split('-') as [string, SlotId]
  const week = Number(weekPart) as WeekNumber
  const { day, format } = slotDetails[slot]
  const sample = sampleFor(plan)
  const suggestion = sample.copy.calendar[id]
  const meaning = sample.gloss?.calendar[id]
  const shown = shownText(plan, post.text, suggestion, meaning)
  const look = statusLook(post, due)
  const live = post.status === 'approved' || post.status === 'scheduled' || post.status === 'published'

  const facts: Partial<Record<keyof typeof liveChecks, { missing: boolean; text: string }>> = {
    owner: post.owner.trim()
      ? { missing: false, text: `Named: ${post.owner.trim()}.` }
      : { missing: true, text: 'No owner named yet.' },
    date: date ? { missing: false, text: `Planned for ${formatDate(date, plan.market, 'long')}.` } : { missing: true, text: 'No launch date set.' },
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Week ${week} ${slot === 'paid' ? 'paid action' : day}: ${weekThemes[week]}`}
      size="wide"
      actions={
        <Button variant="primary" onClick={onClose}>
          Done
        </Button>
      }
    >
      <div ref={form} className="flex flex-col gap-4">
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <span className="tabular-nums">{date ? formatDate(date, plan.market, 'long') : 'No date yet'}</span>
          <span className="text-muted">{format}</span>
          <Status tone={look.tone}>{look.words}</Status>
        </p>
        <div>
          <TextField
            label={slot === 'paid' ? 'Action' : 'Post text'}
            rows={3}
            lang={shown.lang}
            value={shown.text}
            onChange={(text) => setPostText(id, text === suggestion ? null : text)}
            hint={
              shown.edited ? (
                <>
                  Suggestion: <span lang={sample.locale}>{suggestion}</span>
                  <Gloss text={meaning} />
                </>
              ) : (
                'This is the suggested text. Change it to suit your business.'
              )
            }
          />
          <Gloss text={shown.meaning} className="mt-1" />
          {shown.edited && (
            <Button
              className="mt-2"
              onClick={() => {
                setPostText(id, null)
                form.current!.querySelector('textarea')!.focus()
              }}
            >
              Use the suggestion
            </Button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Owner" value={post.owner} maxLength={80} onChange={(owner) => updatePost(id, { owner })} />
          <SelectField
            label="Status"
            value={post.status}
            onChange={(status) => updatePost(id, { status })}
            options={POST_STATUSES.map((value) => ({ value, label: statusNames[value] }))}
          />
        </div>
        <p className="text-small text-muted">Changes save as you make them.</p>
        <div aria-live="polite">
          {live && (
            <section aria-label="Checks before this goes live" className="border-t border-line pt-3">
              <h3 className="font-semibold">Check before this goes live</h3>
              <p className="text-muted">{calendarText.checkBeforeLive}</p>
              <dl className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-[7rem_1fr]">
                {Object.entries(liveChecks).map(([key, check]) => {
                  const fact = facts[key as keyof typeof liveChecks]
                  return (
                    <div key={key} className="contents">
                      <dt className="font-semibold">{check.label}</dt>
                      <dd>
                        {check.ask}{' '}
                        {fact && (fact.missing ? <Status tone="warn">{fact.text}</Status> : <span className="text-muted">{fact.text}</span>)}
                      </dd>
                    </div>
                  )
                })}
              </dl>
              <p className="mt-2 text-small text-muted">{calendarText.notAnApproval}</p>
            </section>
          )}
        </div>
      </div>
    </Dialog>
  )
}
