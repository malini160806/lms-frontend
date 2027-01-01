import { useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { Search, Trash2, Users } from 'lucide-react'
import { AdminTopbar } from '@/components/navigation/AdminTopbar'
import { Pagination } from '@/components/ui/Pagination'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAdminStore } from '@/store/adminStore'
import { permissionModules, permissionActions } from '@/data/mock/admin'
import { usePagination } from '@/utils/usePagination'
import { cn } from '@/utils/cn'

const ROLES = ['STUDENT', 'EMPLOYEE', 'ADMIN']
const STATUS_CLASS = { Active: 'status-badge--success', Inactive: 'status-badge--neutral' }

export default function UsersRolesPage() {
  const { users, setUserStatus, setUserRole, deleteUser, permissions, togglePermission } = useAdminStore()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const [pendingDeleteId, setPendingDeleteId] = useState(null)

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
      const matchesRole = roleFilter === 'All' || u.role === roleFilter
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter
      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  const selected = users.find((u) => u.id === selectedId)
  const pendingDeleteUser = users.find((u) => u.id === pendingDeleteId)
  const { pageItems, ...pagination } = usePagination(filtered, 10, `${search}|${roleFilter}|${statusFilter}`)

  return (
    <div className="stack stack-lg">
      <AdminTopbar icon={Users} title="Users & Roles" subtitle="Manage platform access across students, employees and admins" />

      <div className="row row-gap-md row-wrap">
        <div className="input-group admin-search-group">
          <Search className="input-group__icon" size={18} />
          <input className="input" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="select admin-filter-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option>All</option>
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select className="select admin-filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
      </div>

      <div className="card">
        <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr><th>User</th><th>Role</th><th>Batch</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {pageItems.map((u) => (
              <tr key={u.id} className="card-interactive" onClick={() => setSelectedId(u.id)}>
                <td>
                  <div className="table-user-cell">
                    <div className="text-body text-strong">{u.name}</div>
                    <div className="text-secondary">{u.email}</div>
                  </div>
                </td>
                <td>
                  <select
                    className="select"
                    value={u.role}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setUserRole(u.id, e.target.value)}
                  >
                    {ROLES.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </td>
                <td>{u.batch}</td>
                <td><span className={cn('status-badge', STATUS_CLASS[u.status])}>{u.status}</span></td>
                <td onClick={(e) => e.stopPropagation()}>
                  <div className="row row-gap-sm">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => { setUserStatus(u.id, u.status === 'Active' ? 'Inactive' : 'Active'); toast.success(`${u.name} ${u.status === 'Active' ? 'deactivated' : 'activated'}`) }}
                    >
                      {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button className="btn btn-icon btn-ghost" onClick={() => setPendingDeleteId(u.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty-state">
            <h2 className="heading-sm">No users match these filters</h2>
            <p className="text-secondary">Try a different search term or clear the role/status filters.</p>
          </div>
        )}
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          onPageSizeChange={pagination.setPageSize}
        />
      </div>

      <ConfirmDialog
        open={!!pendingDeleteId}
        title="Remove this user?"
        description={pendingDeleteUser ? `${pendingDeleteUser.name} will lose platform access. This cannot be undone.` : undefined}
        confirmLabel="Remove user"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          deleteUser(pendingDeleteId)
          toast.success('User removed')
          setPendingDeleteId(null)
        }}
      />

      {selected && (
        <div className="card stack stack-md">
          <h2 className="heading-sm">Permissions matrix — {selected.name} ({selected.role})</h2>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Module</th>
                  {permissionActions.map((a) => <th key={a}>{a}</th>)}
                </tr>
              </thead>
              <tbody>
                {permissionModules.map((mod) => (
                  <tr key={mod}>
                    <td>{mod}</td>
                    {permissionActions.map((action) => (
                      <td key={action}>
                        <input
                          type="checkbox"
                          checked={permissions[mod][action]}
                          onChange={() => togglePermission(mod, action)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
