type Rows = readonly (readonly string[])[]

/** Every field quoted, quotes doubled, CRLF between rows. */
export const toCsv = (rows: Rows) =>
  rows.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(',')).join('\r\n')

export function downloadCsv(filename: string, rows: Rows) {
  const csv = toCsv(rows)
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
