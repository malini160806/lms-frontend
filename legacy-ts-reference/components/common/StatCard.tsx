import type { LucideIcon } from 'lucide-react'
import { ArrowDown, ArrowUp } from 'lucide-react'

export interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  trend?: { value: number; direction: 'up' | 'down' }
}

export function StatCard({ label, value, icon: Icon, tone = 'default', trend }: StatCardProps) {
  return (
    <div className="stat-card">
      <div>
        <p className="stat-card-value">{value}</p>
        <p className="stat-card-label">{label}</p>
        {trend && (
          <span className="stat-card-trend" data-direction={trend.direction}>
            {trend.direction === 'up' ? <ArrowUp className="stat-card-trend-icon" /> : <ArrowDown className="stat-card-trend-icon" />}
            {trend.value}%
          </span>
        )}
      </div>
      <div className="stat-card-icon-wrap" data-tone={tone === 'default' ? undefined : tone}>
        <Icon className="stat-card-icon" />
      </div>
    </div>
  )
}
