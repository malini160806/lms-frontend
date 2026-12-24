import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface PerformancePoint {
  label: string
  value: number
}

export function PerformanceLineChart({ data, unit = '%' }: { data: PerformancePoint[]; unit?: string }) {
  if (data.length === 0) return <div className="chart-empty-state">No test attempts yet</div>

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ left: 0, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} width={36} domain={[0, 100]} />
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const item = payload[0].payload as PerformancePoint
            return (
              <div className="chart-tooltip">
                <p className="chart-tooltip-label">{item.label}</p>
                <p>
                  {item.value}
                  {unit}
                </p>
              </div>
            )
          }}
        />
        <Line type="monotone" dataKey="value" stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--chart-1)' }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
