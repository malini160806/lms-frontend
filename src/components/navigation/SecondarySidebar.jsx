import { Link } from 'react-router-dom'
import { getSubjectProgress, getFavorites } from '@/data/mock/progress'
import { useAuthStore } from '@/store/authStore'

export function SecondarySidebar() {
  const user = useAuthStore((s) => s.user)
  const subjectProgress = getSubjectProgress(user?.id)
  const favorites = getFavorites(user?.id)

  return (
    <aside className="secondary-sidebar laptop-only">
      <div className="secondary-sidebar__section">
        <div className="chip chip--primary">GATE Civil 2026</div>
      </div>

      <div className="secondary-sidebar__section">
        <div className="secondary-sidebar__title">Subjects</div>
        <div className="stack stack-md">
          {subjectProgress.map((s) => (
            <div key={s.subjectId} className="stack stack-sm">
              <div className="row-between">
                <span className="text-body">{s.name}</span>
                <span className="text-secondary">{s.percent}%</span>
              </div>
              <div className="onboarding-progress-track">
                <div className="onboarding-progress-fill" style={{ '--progress': `${s.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="secondary-sidebar__section">
        <div className="secondary-sidebar__title">Favorites</div>
        <div className="stack stack-sm">
          {favorites.map((f) => (
            <Link key={f.id} to={f.href} className="text-secondary">
              {f.label}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  )
}
