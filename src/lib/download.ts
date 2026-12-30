type Rows = readonly (readonly string[])[]

/**
 * Every field quoted, quotes doubled, CRLF between rows. A leading formula character is defused so
 * that typed notes cannot run as formulas in a spreadsheet.
 */
export const toCsv = (rows: Rows, separator = ',') =>
  rows
    .map((row) =>
      row.map((value) => `"${value.replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`).join(separator),
    )
    .join('\r\n')

export function downloadFile(filename: string, content: string, type: 'application/json' | 'text/csv' | 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
