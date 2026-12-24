import type { CSSProperties, ReactNode } from 'react'

export function ChartContainer({
  title,
  description,
  action,
  children,
  height = 260,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  height?: number
}) {
  return (
    <div className="chart-container">
      <div className="chart-container-header">
        <div>
          <p className="card-title">{title}</p>
          {description && <p className="card-subtitle">{description}</p>}
        </div>
          {action}
      </div>
      <div className="chart-viewport" style={{ '--chart-viewport-height': `${height}px` } as CSSProperties}>
        {children}
      </div>
    </div>
  )
}
