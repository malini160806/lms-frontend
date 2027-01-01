import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Bell } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useNotificationStore } from '@/store/notificationStore'
import { getBatchById, getCourseById } from '@/data/mock/courses'
import { getAllTopics } from '@/data/mock/subjects'
import { tests } from '@/data/mock/tests'
import { Avatar } from '@/components/common/Avatar'

export function TopBar() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const batch = getBatchById(user?.batchId)
  const course = getCourseById(user?.courseId)
  const unreadNotifications = useNotificationStore((s) => s.getUnreadCount())
  const [query, setQuery] = useState('')

  // Jumps straight to the best-matching topic's notes or test when there is
  // an unambiguous match, otherwise falls back to the syllabus so the query
  // always lands somewhere relevant rather than being silently dropped.
  function handleSearchSubmit(e) {
    e.preventDefault()
    const q = query.trim().toLowerCase()
    if (!q) return
    const topic = getAllTopics().find((t) => t.name.toLowerCase().includes(q))
    const test = tests.find((t) => t.title.toLowerCase().includes(q))
    if (topic) navigate(`/app/notes/${topic.subjectId}/${topic.id}`)
    else if (test) navigate(`/app/tests/${test.id}/instructions`)
    else navigate('/app/syllabus')
    setQuery('')
  }

  return (
    <header className="topbar laptop-only">
      <form className="topbar__search input-group" onSubmit={handleSearchSubmit}>
        <Search className="input-group__icon" size={18} strokeWidth={1.75} />
        <input
          className="input"
          placeholder="Search topics, tests, notes…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      <div className="row row-gap-md">
        {batch && <span className="chip chip--primary">{batch.name}</span>}
        <Link to="/app/notifications" className="btn btn-icon btn-ghost icon-badge-anchor" aria-label="Notifications">
          <Bell size={20} strokeWidth={1.75} />
          {unreadNotifications > 0 && <span className="icon-badge-dot" aria-hidden="true" />}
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
