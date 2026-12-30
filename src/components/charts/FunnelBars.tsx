import { TBody, Table, Td, Th, THead, Tr } from '../ui/Table'

interface FunnelRow {
  label: string
  count: number | null
  /** Already formatted, for example "62%"; null when it cannot be worked out. */
  rate: string | null
}

/** A table whose counts are also drawn as horizontal bars on one scale. */
export function FunnelBars({ caption, rows, format }: { caption: string; rows: readonly FunnelRow[]; format: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.count ?? 0))
  return (
    <Table caption={caption}>
      <THead>
        <Tr>
          <Th>Step</Th>
          <Th>Count</Th>
          <Th numeric className="whitespace-nowrap">Step rate</Th>
        </Tr>
      </THead>
      <TBody>
        {rows.map((row) => (
          <Tr key={row.label}>
            <Th scope="row" className="w-px font-normal sm:min-w-28 sm:whitespace-nowrap">
              {row.label}
            </Th>
            <Td className="w-full">
              {row.count === null ? (
                <span className="text-muted">Not recorded</span>
              ) : (
                <span className="flex items-center gap-2">
                  {/* The longest bar stops short of the edge so its count stays beside it. */}
                  <span
                    aria-hidden="true"
                    className="h-4 shrink-0 rounded-r-[4px] bg-data print:[print-color-adjust:exact]"
                    style={{ width: `calc((100% - 3rem) * ${row.count / max})`, minWidth: row.count > 0 ? 2 : 0 }}
                  />
                  <span className="font-semibold tabular-nums">{format(row.count)}</span>
                </span>
              )}
            </Td>
            <Td numeric>
              {row.rate ?? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">Not available</span>
                </>
              )}
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  )
}
