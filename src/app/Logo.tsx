/** A boundary around a point. index.html repeats these shapes in the favicon. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <rect width="24" height="24" rx="5" className="fill-accent" />
      <path
        d="M12.500 4.200c4 .100 7.200 2.900 7.100 6.500-.100 2-1.500 2.700-1.900 4.500-.6 2.700-2.800 4.600-6 4.500-4.200-.200-7.300-3.200-7.300-7.400 0-4.600 3.600-8.200 8.100-8.100Z"
        fill="none"
        className="stroke-page"
        strokeWidth="2"
      />
      <circle cx="11.800" cy="12" r="2.800" className="fill-page" />
    </svg>
  )
}
