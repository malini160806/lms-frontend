import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { truncate } from '@/utils/format'

export function CourseCompletionChart({ data }: { data: { courseName: string; completionRate: number }[] }) {
  const chartData = data.map((d) => ({ ...d, label: truncate(d.courseName, 16) }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} layout="vertical" margin={{ left: 12 }}>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="label" width={120} tickLine={false} axisLine={false} />
        <Tooltip
          cursor={{ fill: 'var(--surface-hover)' }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const item = payload[0].payload as { courseName: string; completionRate: number }
            return (
              <div className="chart-tooltip">
                <p className="chart-tooltip-label">{item.courseName}</p>
                <p>{item.completionRate}% average completion</p>
              </div>
            )
          }}
        />
        <Bar dataKey="completionRate" radius={[0, 6, 6, 0]} fill="var(--chart-3)" barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  )
}
