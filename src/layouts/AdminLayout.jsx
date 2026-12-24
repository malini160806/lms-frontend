import { Outlet } from 'react-router-dom'
import { AdminSidebar } from '@/components/navigation/AdminSidebar'

export default function AdminLayout() {
  return (
    <div className="admin-theme admin-shell">
      <AdminSidebar />
      <main className="admin-shell__content">
        <Outlet />
      </main>
    </div>
  )
}
