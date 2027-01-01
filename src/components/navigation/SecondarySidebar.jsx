import { Link } from 'react-router-dom'
import { getFavorites } from '@/data/mock/progress'
import { subjects } from '@/data/mock/subjects'
import { useAuthStore } from '@/store/authStore'
import { usePracticeStore } from '@/store/practiceStore'

export function SecondarySidebar() {
  const user = useAuthStore((s) => s.user)
  const getSubjectPercent = usePracticeStore((s) => s.getSubjectPercent)
  const favorites = getFavorites(user?.id)

  return (
    <aside className="secondary-sidebar laptop-only">
      <div className="secondary-sidebar__section">
        <div className="chip chip--primary">GATE Civil 2026</div>
      </div>

      <div className="secondary-sidebar__section">
        <div className="secondary-sidebar__title">Subjects</div>
        <div className="stack stack-md">
          {subjects.map((s) => {
            const percent = getSubjectPercent(s.id)
            return (
              <div key={s.id} className="stack stack-sm">
                <div className="row-between">
                  <span className="text-body">{s.name}</span>
                  <span className="text-secondary">{percent}%</span>
                </div>
                <div className="onboarding-progress-track">
                  <div className="onboarding-progress-fill" style={{ '--progress': `${percent}%` }} />
                </div>
              </div>
            )
          })}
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
