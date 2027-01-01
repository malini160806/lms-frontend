import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { IconRail } from '@/components/navigation/IconRail'
import { SecondarySidebar } from '@/components/navigation/SecondarySidebar'
import { TopBar } from '@/components/navigation/TopBar'
import { BottomNav } from '@/components/navigation/BottomNav'

export default function StudentLayout() {
  const { pathname } = useLocation()

  // The student shell scrolls at the window/document level (unlike the
  // admin shell's own internal scroll container), so without this a route
  // change that reuses the same element (e.g. paging between notes topics
  // via /app/notes/:subjectId/:topicId) leaves the new page scrolled to
  // wherever the previous one left off instead of starting at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app-shell">
      <IconRail />
      <SecondarySidebar />
      <div className="app-shell__main">
        <TopBar />
        <main className="app-shell__content">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
