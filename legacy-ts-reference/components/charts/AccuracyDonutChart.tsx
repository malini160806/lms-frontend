import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

export interface DonutDatum {
  name: string
  value: number
  color: string
}

export function AccuracyDonutChart({ data, centerLabel, centerValue }: { data: DonutDatum[]; centerLabel: string; centerValue: string }) {
  const total = data.reduce((sum, d) => sum + d.value, 0)

  if (total === 0) {
    return <div className="chart-empty-state">No attempt data available yet</div>
  }

  return (
    <div className="donut-chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="100%" paddingAngle={2} stroke="none">
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const item = payload[0]
              return (
                <div className="chart-tooltip">
                  <p className="chart-tooltip-label">{item.name}</p>
                  <p>{item.value}</p>
                </div>
              )
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-chart-center">
        <strong>{centerValue}</strong>
        <span>{centerLabel}</span>
      </div>
    </div>
  )
}
