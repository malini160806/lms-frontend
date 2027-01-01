import { useNavigate } from 'react-router-dom'
import { LayoutDashboard } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { adminMetrics, batchesTable } from '@/data/mock/admin'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

const STATUS_CLASS = { Live: 'status-badge--success', Upcoming: 'status-badge--warning' }

export default function AdminDashboardPage() {
  const navigate = useNavigate()

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={LayoutDashboard} title="Dashboard" subtitle="GATE Civil & SSC JE operations overview" />

      <div className="row-end">
        <Button onClick={() => navigate('/admin/tests')}>Publish new test</Button>
      </div>

      <div className="admin-metric-grid">
        {adminMetrics.map((m) => (
          <div key={m.id} className="admin-metric-card">
            <span className="text-caption">{m.label}</span>
            <span className="heading-md">{m.value}</span>
            <span className={`status-badge status-badge--${m.tone}`}>{m.tone === 'danger' ? 'Needs attention' : 'On track'}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="heading-sm admin-dashboard-section-title">Active batches</h2>
        <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Batch</th>
              <th>Course</th>
              <th>Students</th>
              <th>Dates</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {batchesTable.map((b) => (
              <tr key={b.id}>
                <td>{b.name}</td>
                <td>{b.course}</td>
                <td>{b.students} students</td>
                <td>{b.dates}</td>
                <td><span className={cn('status-badge', STATUS_CLASS[b.status])}>{b.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  )
}
