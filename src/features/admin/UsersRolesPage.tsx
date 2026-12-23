import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2, UserCog } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { StatusBadge } from '@/components/common/StatusBadge'
import { UserAvatar } from '@/components/common/UserAvatar'
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog'
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable'
import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { userFormSchema, type UserFormValues } from '@/schemas/admin'
import { ROLES } from '@/constants/options'
import { useUserAdminStore } from '@/stores/useUserAdminStore'
import { useAdminCatalogStore } from '@/stores/useAdminCatalogStore'
import { formatDate } from '@/utils/format'
import { toast } from '@/utils/toast'
import type { EntityStatus, Role, StudentProfile, User } from '@/types'

export function UsersRolesPage() {
  const users = useUserAdminStore((s) => s.users)
  const createUser = useUserAdminStore((s) => s.createUser)
  const updateUser = useUserAdminStore((s) => s.updateUser)
  const setStatus = useUserAdminStore((s) => s.setStatus)
  const deleteUser = useUserAdminStore((s) => s.deleteUser)
  const batches = useAdminCatalogStore((s) => s.batches)

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [batchId, setBatchId] = useState<string>('')
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: { name: '', email: '', role: 'student', status: 'active' },
  })
  const selectedRole = watch('role')

  const roleOptions = [{ value: 'all', label: 'All Roles' }, ...ROLES]
  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'archived', label: 'Archived' },
  ]

  const filteredUsers = useMemo(() => {
    return users
      .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
      .filter((u) => roleFilter === 'all' || u.role === roleFilter)
      .filter((u) => statusFilter === 'all' || u.status === statusFilter)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }, [users, search, roleFilter, statusFilter])

  function openCreateDialog() {
    setEditingUser(null)
    setBatchId('')
    reset({ name: '', email: '', role: 'student', status: 'active' })
    setDialogOpen(true)
  }

  function openEditDialog(user: User) {
    setEditingUser(user)
    setBatchId((user as Partial<StudentProfile>).batchId ?? '')
    reset({ name: user.name, email: user.email, role: user.role, status: user.status })
    setDialogOpen(true)
  }

  async function onSubmit(values: UserFormValues) {
    await new Promise((r) => setTimeout(r, 400))
    const patch: Partial<User> & { batchId?: string } = { ...values }
    if (values.role === 'student' && batchId) patch.batchId = batchId

    if (editingUser) {
      updateUser(editingUser.id, patch)
      toast.success('User updated successfully')
    } else {
      createUser(patch as Omit<User, 'id' | 'createdAt'>)
      toast.success('User created successfully')
    }
    setDialogOpen(false)
  }

  function toggleStatus(user: User) {
    const next: EntityStatus = user.status === 'active' ? 'inactive' : 'active'
    setStatus(user.id, next)
    toast.success(`${user.name} is now ${next}`)
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteUser(deleteTarget.id)
    toast.success('User removed')
    setDeleteTarget(null)
  }

  const columns: DataTableColumn<User>[] = [
    {
      key: 'name',
      header: 'User',
      cell: (user) => (
        <div className="table-user-cell">
          <UserAvatar name={user.name} src={user.avatarUrl} size="sm" />
          <div>
            <p className="card-title">{user.name}</p>
            <p className="ui-table-cell-muted">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      cell: (user) => (
        <Select value={user.role} onValueChange={(value) => updateUser(user.id, { role: value as Role })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: 'batch',
      header: 'Batch',
      cell: (user) => <span className="ui-table-cell-muted">{(user as Partial<StudentProfile>).batchId ?? '—'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      cell: (user) => <StatusBadge status={user.status} />,
    },
    {
      key: 'createdAt',
      header: 'Joined',
      cell: (user) => <span className="ui-table-cell-muted">{formatDate(user.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: '',
      cell: (user) => (
        <div className="ui-table-actions">
          <Switch checked={user.status === 'active'} onCheckedChange={() => toggleStatus(user)} aria-label="Toggle active status" />
          <Button variant="ghost" size="icon" onClick={() => openEditDialog(user)} aria-label={`Edit ${user.name}`}>
            <UserCog className="ui-button-icon" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(user)} aria-label={`Delete ${user.name}`}>
            <Trash2 className="ui-button-icon" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Users & Roles"
        description="Manage students, faculty and administrators across the platform."
        actions={
          <Button onClick={openCreateDialog}>
            <Plus className="ui-button-icon" /> Add User
          </Button>
        }
      />

      <div className="management-toolbar">
        <div className="management-toolbar-row">
          <div className="management-toolbar-filters">
            <SearchInput value={search} onChange={setSearch} placeholder="Search by name or email..." />
            <FilterDropdown label="Role" options={roleOptions} value={roleFilter} onChange={setRoleFilter} />
            <FilterDropdown label="Status" options={statusOptions} value={statusFilter} onChange={setStatusFilter} />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filteredUsers}
          getRowId={(u) => u.id}
          pageSize={10}
          emptyTitle="No users found"
          emptyDescription="Try adjusting your search or filters."
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUser ? 'Edit User' : 'Add New User'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <DialogBody>
              <div className="form-section">
                <FormField label="Full name" required error={errors.name?.message}>
                  <Input invalid={!!errors.name} {...register('name')} />
                </FormField>
                <FormField label="Email" required error={errors.email?.message}>
                  <Input type="email" invalid={!!errors.email} {...register('email')} />
                </FormField>
                <div className="form-row" data-cols="2">
                  <FormField label="Role" required>
                    <Select value={selectedRole} onValueChange={(v) => setValue('role', v as UserFormValues['role'])}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                  <FormField label="Status" required>
                    <Select defaultValue="active" onValueChange={(v) => setValue('status', v as UserFormValues['status'])}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>
                {selectedRole === 'student' && (
                  <FormField label="Assign Batch" hint="Optional - assigns the student to a batch">
                    <Select value={batchId} onValueChange={setBatchId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a batch" />
                      </SelectTrigger>
                      <SelectContent>
                        {batches.map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              </div>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                {editingUser ? 'Save Changes' : 'Create User'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove user"
        description={`Are you sure you want to remove ${deleteTarget?.name ?? 'this user'}? This action cannot be undone.`}
        confirmLabel="Remove"
        onConfirm={confirmDelete}
      />
    </PageContainer>
  )
}
