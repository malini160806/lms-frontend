import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { SubjectProgress } from '@/types'
import { truncate } from '@/utils/format'

export function SubjectProgressChart({ data }: { data: SubjectProgress[] }) {
  const chartData = data.map((d) => ({ ...d, label: truncate(d.subjectName, 14) }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} layout="vertical" margin={{ left: 12 }}>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="label" width={110} tickLine={false} axisLine={false} />
        <Tooltip
          cursor={{ fill: 'var(--surface-hover)' }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const item = payload[0].payload as SubjectProgress
            return (
              <div className="chart-tooltip">
                <p className="chart-tooltip-label">{item.subjectName}</p>
                <p>{item.completionPercent}% complete</p>
                <p>{item.accuracy}% accuracy</p>
              </div>
            )
          }}
        />
        <Bar dataKey="completionPercent" radius={[0, 6, 6, 0]} fill="var(--chart-2)" barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  )
}
