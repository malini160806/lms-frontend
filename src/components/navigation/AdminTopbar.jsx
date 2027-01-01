import { Bell, Menu } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'
import { Avatar } from '@/components/common/Avatar'

export function AdminTopbar({ title, subtitle, icon: Icon }) {
  const user = useAuthStore((s) => s.user)
  const openDrawer = useUiStore((s) => s.openMobileNavDrawer)

  return (
    <header className="admin-topbar">
      <div className="row row-gap-md">
        <button
          type="button"
          className="btn btn-icon btn-ghost admin-topbar__menu-btn"
          aria-label="Open navigation"
          onClick={openDrawer}
        >
          <Menu size={20} strokeWidth={1.75} />
        </button>
        {Icon && (
          <div className="admin-topbar__icon" aria-hidden="true">
            <Icon size={20} strokeWidth={1.75} />
          </div>
        )}
        <div>
          <h1 className="heading-md">{title}</h1>
          {subtitle && <p className="text-secondary">{subtitle}</p>}
        </div>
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
