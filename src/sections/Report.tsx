import { useRef, useState } from 'react'
import { Button } from '../components/Button'
import { DownloadIcon, SearchIcon } from '../components/icons'
import { Section } from '../components/Section'
import { sections } from '../content/navigation'
import { reportColumns, reportControls, reportMeta, reportRows, reportSummary } from '../content/report'
import { downloadCsv } from '../lib/downloadCsv'

const download = () =>
  downloadCsv(reportControls.csvFilename, [
    reportColumns,
    ...reportRows.map((row) => [row.metric, row.current, row.prior, row.interpretation]),
  ])

export function Report() {
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const needle = query.trim().toLowerCase()
  const rows = reportRows.filter((row) => `${row.metric} ${row.interpretation}`.toLowerCase().includes(needle))
  const [metric, current, prior, interpretation] = reportColumns

  return (
    <Section
      id="reports"
      actions={
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <label className="relative flex-1 sm:w-64 sm:flex-none">
            <span className="sr-only">{reportControls.searchLabel}</span>
            <SearchIcon className="pointer-events-none absolute top-3 left-3 text-muted" />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={reportControls.searchPlaceholder}
              className="min-h-11 w-full min-w-48 rounded-control border border-control bg-surface pr-3 pl-10 text-base placeholder:text-muted"
            />
          </label>
          <Button variant="primary" onClick={download} className="max-sm:w-full">
            <DownloadIcon />
            {reportControls.download}
          </Button>
        </div>
      }
    >
      <div className="rounded-surface bg-surface px-4 md:px-6">
        <ul className="flex flex-wrap gap-x-10 gap-y-1 border-b border-line py-4 type-small text-muted">
          {reportMeta.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        {rows.length > 0 ? (
          <table role="table" className="w-full table-fixed border-collapse text-left tabular-nums max-md:block">
            <caption className="sr-only">{sections.reports.title}</caption>
            <colgroup className="max-md:hidden">
              <col className="w-[32%]" />
              <col className="w-[13%]" />
              <col className="w-[13%]" />
              <col />
            </colgroup>
            <thead role="rowgroup" className="max-md:sr-only">
              <tr role="row" className="border-b border-control type-small">
                {reportColumns.map((column) => (
                  <th key={column} role="columnheader" scope="col" className="py-3 pr-4 font-bold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup" className="max-md:block">
              {rows.map((row) => (
                <tr
                  key={row.metric}
                  role="row"
                  className="border-line not-first:border-t max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:py-4"
                >
                  <th role="rowheader" scope="row" className="py-4 pr-4 align-baseline font-semibold max-md:col-span-2 max-md:p-0">
                    <span className="sr-only">{metric}: </span>
                    {row.metric}
                  </th>
                  {(
                    [
                      [current, row.current],
                      [prior, row.prior],
                    ] as const
                  ).map(([label, value]) => (
                    <td key={label} role="cell" className="py-4 pr-4 align-baseline type-small text-muted max-md:p-0 max-md:pt-2">
                      <span aria-hidden="true" className="block md:hidden">
                        {label}
                      </span>
                      {value}
                    </td>
                  ))}
                  <td role="cell" className="py-4 align-baseline type-small max-md:col-span-2 max-md:p-0 max-md:pt-2">
                    <span className="sr-only">{interpretation}: </span>
                    {row.interpretation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-start gap-4 py-10">
            <p className="type-sub">{reportControls.noMatches}</p>
            <Button
              onClick={() => {
                setQuery('')
                input.current?.focus()
              }}
            >
              {reportControls.clear}
            </Button>
          </div>
        )}

        <p role="status" className="border-t border-line py-3 type-small text-muted tabular-nums">
          {reportControls.count(rows.length, reportRows.length)}
        </p>
      </div>

      <div className="mt-8 grid gap-x-12 gap-y-4 md:grid-cols-2">
        <div>
          <h3 className="type-sub">{reportSummary.title}</h3>
          <p className="mt-2 measure">{reportSummary.body}</p>
        </div>
        <p className="measure type-small text-muted">{reportSummary.note}</p>
      </div>
    </Section>
  )
}
