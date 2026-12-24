import { Link } from 'react-router-dom'
import { Search, Bell } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { getBatchById, getCourseById } from '@/data/mock/courses'
import { Avatar } from '@/components/common/Avatar'

export function TopBar() {
  const user = useAuthStore((s) => s.user)
  const batch = getBatchById(user?.batchId)
  const course = getCourseById(user?.courseId)

  return (
    <header className="topbar laptop-only">
      <div className="topbar__search input-group">
        <Search className="input-group__icon" size={18} strokeWidth={1.75} />
        <input className="input" placeholder="Search topics, tests, notes…" />
      </div>

      <div className="row row-gap-md">
        {batch && <span className="chip chip--primary">{batch.name}</span>}
        <Link to="/app/notifications" className="btn btn-icon btn-ghost" aria-label="Notifications">
          <Bell size={20} strokeWidth={1.75} />
        </Link>
        <Avatar name={user?.name} />
        <div>
          <div className="text-body">{user?.name}</div>
          <div className="text-secondary">{course?.name}</div>
        </div>
      </div>
    </header>
  )
}
