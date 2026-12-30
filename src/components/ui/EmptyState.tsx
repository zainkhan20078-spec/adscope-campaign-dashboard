import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  children: ReactNode
}

export function EmptyState({ title, children }: EmptyStateProps) {
  return (
    <div className="border-y border-line py-8">
      <h2 className="text-section font-semibold">{title}</h2>
      <p className="mt-1 measure text-muted">{children}</p>
    </div>
  )
}
