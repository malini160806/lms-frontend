import { Outlet } from 'react-router-dom'
import { IconRail } from '@/components/navigation/IconRail'
import { SecondarySidebar } from '@/components/navigation/SecondarySidebar'
import { TopBar } from '@/components/navigation/TopBar'
import { BottomNav } from '@/components/navigation/BottomNav'

export default function StudentLayout() {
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
