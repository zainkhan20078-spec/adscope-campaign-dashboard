/** The scope mark. Lime tile with navy rings in both themes. */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true" className="shrink-0">
      <rect width="36" height="36" rx="8" className="fill-lime" />
      <g className="stroke-on-lime" strokeWidth="2.5">
        <circle cx="18" cy="18" r="9" />
        <path d="M18 4v7M18 25v7M4 18h7M25 18h7" />
      </g>
      <circle cx="18" cy="18" r="3.5" className="fill-on-lime" />
    </svg>
  )
}
