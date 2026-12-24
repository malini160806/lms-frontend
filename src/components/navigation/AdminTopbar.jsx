import { Bell } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { Avatar } from '@/components/common/Avatar'

export function AdminTopbar({ title, subtitle }) {
  const user = useAuthStore((s) => s.user)

  return (
    <header className="admin-topbar">
      <div>
        <h1 className="heading-md">{title}</h1>
        {subtitle && <p className="text-secondary">{subtitle}</p>}
      </div>
      <div className="row row-gap-md">
        <button className="btn btn-icon btn-ghost" aria-label="Notifications">
          <Bell size={20} strokeWidth={1.75} />
        </button>
        <Avatar name={user?.name} />
        <div>
          <div className="text-body">{user?.name}</div>
          <div className="text-secondary">{user?.designation ?? user?.role}</div>
        </div>
      </div>
    </header>
  )
}
