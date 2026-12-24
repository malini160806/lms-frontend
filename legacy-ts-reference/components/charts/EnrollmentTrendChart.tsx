import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatDate } from '@/utils/format'

export function EnrollmentTrendChart({ data }: { data: { date: string; count: number }[] }) {
  const chartData = data.map((d) => ({ ...d, label: formatDate(d.date, 'dd MMM') }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData} margin={{ left: 0, right: 12 }}>
        <defs>
          <linearGradient id="enrollmentFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} width={32} />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const item = payload[0].payload as { label: string; count: number }
            return (
              <div className="chart-tooltip">
                <p className="chart-tooltip-label">{item.label}</p>
                <p>{item.count} new enrollments</p>
              </div>
            )
          }}
        />
        <Area type="monotone" dataKey="count" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#enrollmentFill)" />
      </AreaChart>
    </ResponsiveContainer>
  )
}
