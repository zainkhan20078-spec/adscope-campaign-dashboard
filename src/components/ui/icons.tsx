import type { ReactNode, SVGProps } from 'react'

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & { size?: number }

const icon = (paths: ReactNode) =>
  function Icon({ size = 18, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        {...props}
      >
        {paths}
      </svg>
    )
  }

export const OverviewIcon = icon(<path d="M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z" />)
export const SetupIcon = icon(<path d="m3.5 6 1.5 1.5L8 4.5M3.5 17l1.5 1.5 3-3M11 6h9.5M11 12h9.5M11 17.5h9.5M4 12h3" />)
export const AreasIcon = icon(
  <>
    <path d="M12 21s-6.500-5.600-6.500-11a6.500 6.500 0 0 1 13 0c0 5.400-6.500 11-6.500 11Z" />
    <circle cx="12" cy="10" r="2.300" />
  </>,
)
// A banknote: the sidebar is shared by markets with different currencies.
export const BudgetIcon = icon(
  <>
    <path d="M3.500 6.500h17v11h-17zM6.500 9.500v5M17.500 9.500v5" />
    <circle cx="12" cy="12" r="2.500" />
  </>,
)
export const CalendarIcon = icon(<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4" />)
export const CreativeIcon = icon(
  <>
    <path d="M4 4h16v16H4zM4.500 17l5-5 4 4 2.500-2.500 3.500 3.500" />
    <circle cx="15" cy="9" r="1.500" />
  </>,
)
export const ReportsIcon = icon(<path d="M4 20h16M7 20v-7M12 20V5M17 20v-10" />)
export const MenuIcon = icon(<path d="M4 7h16M4 12h16M4 17h16" />)
export const CloseIcon = icon(<path d="m6 6 12 12M18 6 6 18" />)
export const CheckIcon = icon(<path d="m5 12.500 4.500 4.500L19 7.500" />)
export const ChevronDownIcon = icon(<path d="m6 9 6 6 6-6" />)
export const ChevronRightIcon = icon(<path d="m9 6 6 6-6 6" />)
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />)
export const TrashIcon = icon(<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13" />)
export const DownloadIcon = icon(<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14" />)
export const UploadIcon = icon(<path d="M12 15V4M7 8.500l5-5 5 5M5 20h14" />)
export const CopyIcon = icon(<path d="M9 9h11v11H9zM5 15H4V4h11v1" />)
export const ResetIcon = icon(<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500M4.500 4v4h4" />)
export const ExampleIcon = icon(<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />)
export const SunIcon = icon(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700" />
  </>,
)
export const MoonIcon = icon(<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z" />)

/* Status shapes differ, so state never rests on colour. */
export const GoodIcon = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.500 2.800 2.800L16.200 9.500" />
  </>,
)
export const WarnIcon = icon(<path d="M12 4 2.800 20h18.4L12 4ZM12 10v4.500M12 17.200v.100" />)
export const BadIcon = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m9 9 6 6M15 9l-6 6" />
  </>,
)
export const PendingIcon = icon(<circle cx="12" cy="12" r="9" strokeDasharray="3.500 3.600" />)
