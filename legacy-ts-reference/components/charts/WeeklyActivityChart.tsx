import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { DailyActivity } from '@/types'
import { formatDate } from '@/utils/format'

export function WeeklyActivityChart({ data }: { data: DailyActivity[] }) {
  const chartData = data.slice(-7).map((d) => ({ ...d, label: formatDate(d.date, 'EEE') }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} barSize={28}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} width={32} />
        <Tooltip
          cursor={{ fill: 'var(--surface-hover)' }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const item = payload[0].payload as DailyActivity & { label: string }
            return (
              <div className="chart-tooltip">
                <p className="chart-tooltip-label">{item.label}</p>
                <p>{item.studyMinutes} min studied</p>
                <p>{item.questionsAttempted} questions attempted</p>
              </div>
            )
          }}
        />
        <Bar dataKey="studyMinutes" radius={[6, 6, 0, 0]} fill="var(--chart-1)" />
      </BarChart>
    </ResponsiveContainer>
  )
}
