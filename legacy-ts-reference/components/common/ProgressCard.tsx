import { Progress } from '@/components/ui/progress'

export function ProgressCard({
  title,
  subtitle,
  percent,
  tone = 'default',
}: {
  title: string
  subtitle?: string
  percent: number
  tone?: 'default' | 'success' | 'warning' | 'danger'
}) {
  return (
    <div className="progress-card">
      <div className="card-header">
        <div>
          <p className="card-title">{title}</p>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
        <span className="text-section-title">{percent}%</span>
      </div>
      <Progress value={percent} tone={tone} />
    </div>
  )
}
