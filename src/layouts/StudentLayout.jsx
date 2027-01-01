import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { IconRail } from '@/components/navigation/IconRail'
import { SecondarySidebar } from '@/components/navigation/SecondarySidebar'
import { TopBar } from '@/components/navigation/TopBar'
import { BottomNav } from '@/components/navigation/BottomNav'

export default function StudentLayout() {
  const { pathname } = useLocation()
  const contentRef = useRef(null)

  // .app-shell__content is its own scroll container (the shell itself is
  // viewport-constrained so the icon rail/secondary sidebar never move with
  // it - see .app-shell in index.css), so resetting scroll on route change
  // means resetting *this* container's scrollTop, not the window's - the
  // window no longer scrolls at all. Mirrors AdminLayout's identical pattern.
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0
  }, [pathname])

  return (
    <div className="app-shell">
      <IconRail />
      <SecondarySidebar />
      <div className="app-shell__main">
        <TopBar />
        <main className="app-shell__content" ref={contentRef}>
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
