import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AdminSidebar } from '@/components/navigation/AdminSidebar'
import { useUiStore } from '@/store/uiStore'
import { cn } from '@/utils/cn'

export default function AdminLayout() {
  const location = useLocation()
  const contentRef = useRef(null)
  const isCollapsed = useUiStore((s) => s.isAdminSidebarCollapsed)
  const isDrawerOpen = useUiStore((s) => s.isMobileNavDrawerOpen)
  const closeDrawer = useUiStore((s) => s.closeMobileNavDrawer)

  // Each admin page is a flat route (no nested detail views), so resetting
  // scroll on every pathname change is always the right call here - there is
  // no "return to a previous list" case within /admin/* to preserve.
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0
    closeDrawer()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <div className={cn('admin-theme admin-shell', isCollapsed && 'admin-shell--collapsed', isDrawerOpen && 'is-drawer-open')}>
      <AdminSidebar onNavigate={closeDrawer} />
      {isDrawerOpen && <div className="admin-sidebar-scrim" onClick={closeDrawer} aria-hidden="true" />}
      <div className="admin-shell__main">
        <main className="admin-shell__content" ref={contentRef}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
