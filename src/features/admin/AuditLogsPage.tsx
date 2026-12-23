import { useMemo, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { EmptyState } from '@/components/common/EmptyState'
import { Badge } from '@/components/ui/badge'
import { auditLogs } from '@/data/auditLogs'
import { formatDateTime } from '@/utils/format'

export function AuditLogsPage() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  const roleOptions = [
    { value: 'all', label: 'All Roles' },
    { value: 'superadmin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    { value: 'faculty', label: 'Faculty' },
  ]

  const filteredLogs = useMemo(
    () =>
      auditLogs
        .filter((l) => l.action.toLowerCase().includes(search.toLowerCase()) || l.target.toLowerCase().includes(search.toLowerCase()))
        .filter((l) => roleFilter === 'all' || l.actorRole === roleFilter)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [search, roleFilter],
  )

  return (
    <PageContainer>
      <PageHeader title="Audit Logs" description="Track administrative and faculty actions across the platform." />

      <div className="management-toolbar">
        <div className="management-toolbar-filters">
          <SearchInput value={search} onChange={setSearch} placeholder="Search actions or targets..." />
          <FilterDropdown label="Role" options={roleOptions} value={roleFilter} onChange={setRoleFilter} />
        </div>

        {filteredLogs.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No audit log entries found" />
        ) : (
          <div className="form-section">
            {filteredLogs.map((log) => (
              <div className="audit-log-item" key={log.id}>
                <div className="activity-item-icon-wrap">
                  <ShieldCheck className="ui-button-icon" />
                </div>
                <div>
                  <p className="activity-item-title">
                    {log.action} &middot; <span className="ui-table-cell-muted">{log.target}</span>
                  </p>
                  <p className="activity-item-meta">
                    {log.actorName} &middot; {formatDateTime(log.createdAt)}
                  </p>
                </div>
                <Badge tone={log.actorRole === 'superadmin' ? 'brand' : log.actorRole === 'admin' ? 'info' : 'default'}>{log.actorRole}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  )
}
