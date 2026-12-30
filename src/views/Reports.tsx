import { useEffect, useState } from 'react'
import { View } from '../components/View'
import { Button, ConfirmDialog, Disclosure, DownloadIcon, EmptyState, PlusIcon } from '../components/ui'
import { deleteText, reportsText } from '../content/reports'
import { formatDate } from '../domain/dates'
import { csvStyle, formatMoney, formatNumber } from '../domain/format'
import { stageArea } from '../domain/market'
import { splitByWindow } from '../domain/metrics'
import { emptyReport, type WeeklyReport } from '../domain/plan'
import { nextUnreportedWeek, reportRows } from '../domain/weekly'
import { downloadFile, toCsv } from '../lib/download'
import { drafts } from '../state/drafts'
import { usePlan } from '../state/PlanProvider'
import { useToday } from '../state/useToday'
import type { Draft, Editing } from './reports/draft'
import { csvLabels } from './reports/format'
import { Summary } from './reports/Summary'
import { Trends } from './reports/Trends'
import { ALL_WEEKS, WeekDetail } from './reports/WeekDetail'
import { WeekEditor } from './reports/WeekEditor'
import { WeeksTable } from './reports/WeeksTable'

export function Reports() {
  const { plan, deleteReport } = usePlan()
  const today = useToday()
  const [editing, setEditing] = useState<Editing | null>(() => drafts.get<Editing>(plan.market, plan.id))
  const [doomed, setDoomed] = useState<WeeklyReport | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  // Where to put focus once the screen has settled: a week's row, or the Add week button.
  const [focus, setFocus] = useState<string | null>(null)

  useEffect(() => {
    if (focus === null) return
    const target = document.querySelector<HTMLElement>(`[data-week="${CSS.escape(focus)}"]`)
    ;(target ?? document.querySelector<HTMLElement>('[data-add-week]'))?.focus()
    setFocus(null)
  }, [focus])

  const { reports } = plan
  const latest = [...reports].sort((a, b) => a.weekStart.localeCompare(b.weekStart)).at(-1)

  const open = (report: Draft, isNew = false) => setEditing({ draft: report, initial: report, isNew, planId: plan.id })
  const add = () => {
    const area = plan.areas.current
    const blank = emptyReport(crypto.randomUUID(), today, area)
    open({ ...blank, weekStart: nextUnreportedWeek(plan, area, today) }, true)
  }
  const remove = () => {
    deleteReport(doomed!.id)
    drafts.clear(plan.market)
    setEditing(null)
  }
  const exportCsv = () =>
    // The byte order mark makes Excel read the file as UTF-8.
    downloadFile(`catchment-weekly-reports-${plan.market}-${today}.csv`, `\uFEFF${toCsv(reportRows(plan, csvLabels(plan.market), today), csvStyle(plan.market).separator)}`, 'text/csv')

  return (
    <View
      title="Reports"
      description={reportsText.description}
      actions={
        <>
          <Button variant="primary" icon={<PlusIcon />} onClick={add} data-add-week>
            Add week
          </Button>
          {reports.length > 0 && (
            <Button icon={<DownloadIcon />} onClick={exportCsv}>
              Export CSV
            </Button>
          )}
        </>
      }
    >
      {reports.length === 0 ? (
        <div>
          <EmptyState title={reportsText.emptyTitle}>{reportsText.emptyBody}</EmptyState>
          <Disclosure summary="What a useful weekly report includes" className="mt-3">
            <p>{reportsText.summaryGuidance}</p>
            <p>{reportsText.attributionGuidance}</p>
            <p>{reportsText.revenueGuidance}</p>
            <p>{reportsText.breakdownGuidance}</p>
          </Disclosure>
        </div>
      ) : (
        <>
          <Summary plan={plan} today={today} />
          <WeeksTable reports={reports} split={splitByWindow(plan, today)} today={today} onEdit={(r) => open(r)} onDelete={setDoomed} />
          <Trends plan={plan} today={today} />
          <WeekDetail plan={plan} today={today} selected={selected ?? latest?.id ?? ALL_WEEKS} onSelect={setSelected} />
        </>
      )}
      {editing && (
        <WeekEditor
          key={editing.draft.id}
          editing={editing}
          onClose={() => setEditing(null)}
          onSaved={(id) => {
            setEditing(null)
            setSelected(id)
            setFocus(id)
          }}
          onDelete={setDoomed}
          onOpen={(r) => open(r)}
        />
      )}
      <ConfirmDialog
        open={doomed !== null}
        onClose={() => setDoomed(null)}
        onConfirm={remove}
        title={deleteText.title}
        confirmLabel={deleteText.confirm}
        danger
      >
        {doomed &&
          deleteText.body(
            `Week of ${formatDate(doomed.weekStart, plan.market)}, ${stageArea(plan.market, doomed.area).name}`,
            formatMoney(doomed.spend, plan.market),
            formatNumber(doomed.qualifiedLeads, plan.market),
          )}
      </ConfirmDialog>
    </View>
  )
}
