import { footerLines } from '../content/plan'

export function Footer() {
  return (
    <footer className="mt-18 border-t border-line py-8 type-small text-muted rail:mt-28">
      <ul className="flex flex-wrap gap-x-5 gap-y-1">
        {footerLines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </footer>
  )
}
