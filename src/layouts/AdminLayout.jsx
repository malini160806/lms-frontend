import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AdminSidebar } from '@/components/navigation/AdminSidebar'
import { useUiStore } from '@/store/uiStore'
import { cn } from '@/utils/cn'

export default function AdminLayout() {
  const location = useLocation()
  const contentRef = useRef(null)
  const wasDrawerOpenRef = useRef(false)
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

  // Close the off-canvas drawer on Escape and when the viewport grows past
  // the breakpoint where it switches to the always-visible desktop sidebar
  // (matches the 1024px breakpoint in index.css's admin panel section).
  useEffect(() => {
    if (!isDrawerOpen) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer()
    }
    const desktopQuery = window.matchMedia('(min-width: 1025px)')
    const handleViewportChange = (e) => {
      if (e.matches) closeDrawer()
    }
    document.addEventListener('keydown', handleKeyDown)
    desktopQuery.addEventListener('change', handleViewportChange)
    document.body.classList.add('no-scroll')
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      desktopQuery.removeEventListener('change', handleViewportChange)
      document.body.classList.remove('no-scroll')
    }
  }, [isDrawerOpen, closeDrawer])

  // Restore keyboard focus to whichever topbar menu button opened the
  // drawer once it closes (Escape, backdrop click, or nav link click).
  useEffect(() => {
    if (isDrawerOpen) {
      wasDrawerOpenRef.current = true
      return
    }
    if (wasDrawerOpenRef.current) {
      wasDrawerOpenRef.current = false
      document.querySelector('.admin-topbar__menu-btn')?.focus()
    }
  }, [isDrawerOpen])

  return (
    <div className={cn('admin-theme admin-shell', isCollapsed && 'admin-shell--collapsed', isDrawerOpen && 'is-drawer-open')}>
      <AdminSidebar onNavigate={closeDrawer} />
      {isDrawerOpen && <div className="admin-sidebar-scrim" onClick={closeDrawer} aria-hidden="true" />}
      <div className="admin-shell__main" inert={isDrawerOpen}>
        <main className="admin-shell__content" ref={contentRef}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
