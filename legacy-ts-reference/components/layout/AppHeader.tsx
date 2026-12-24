import { useNavigate } from 'react-router-dom'
import { Bell, LogOut, Menu, Moon, Settings, Sun, User as UserIcon } from 'lucide-react'
import { Breadcrumb, type BreadcrumbItemData } from '@/components/ui/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { UserAvatar } from '@/components/common/UserAvatar'
import { useAuthStore } from '@/stores/useAuthStore'
import { useUIStore } from '@/stores/useUIStore'
import { useNotificationStore } from '@/stores/useNotificationStore'
import { usePreferenceStore, resolveEffectiveTheme } from '@/stores/usePreferenceStore'
import { toast } from '@/utils/toast'
import { filterNotificationsByPreferences } from '@/utils/notifications'
import { ROUTES } from '@/constants/routes'

export function AppHeader({
  breadcrumbs,
  profileRoute,
  notificationsRoute,
  settingsRoute,
}: {
  breadcrumbs: BreadcrumbItemData[]
  profileRoute: string
  notificationsRoute: string
  settingsRoute: string
}) {
  const navigate = useNavigate()
  const toggleMobileDrawer = useUIStore((s) => s.toggleMobileDrawer)
  const currentUser = useAuthStore((s) => s.currentUser)
  const logout = useAuthStore((s) => s.logout)
  const notificationItems = useNotificationStore((s) => s.items)
  const notificationPrefs = usePreferenceStore((s) => s.getNotificationPrefs(currentUser?.id ?? ''))
  const unreadCount = currentUser
    ? filterNotificationsByPreferences(
        notificationItems.filter((n) => n.userId === currentUser.id),
        notificationPrefs,
      ).filter((n) => !n.isRead).length
    : 0
  const theme = usePreferenceStore((s) => s.theme)
  const setTheme = usePreferenceStore((s) => s.setTheme)

  const effectiveTheme = resolveEffectiveTheme(theme)

  function handleToggleTheme() {
    setTheme(effectiveTheme === 'dark' ? 'light' : 'dark')
  }

  function handleLogout() {
    logout()
    toast.success('You have been logged out successfully')
    navigate(ROUTES.login)
  }

  if (!currentUser) return null

  return (
    <header className="app-header">
      <div className="app-header-left">
        <button type="button" className="mobile-menu-trigger" onClick={toggleMobileDrawer} aria-label="Open navigation menu">
          <Menu className="ui-button-icon" />
        </button>
        <Breadcrumb items={breadcrumbs} className="hide-mobile" />
      </div>

      <div className="app-header-right">
        <button type="button" className="header-icon-button" onClick={handleToggleTheme} aria-label="Toggle dark mode">
          {effectiveTheme === 'dark' ? <Sun className="ui-button-icon" /> : <Moon className="ui-button-icon" />}
        </button>

        <button type="button" className="header-icon-button" onClick={() => navigate(notificationsRoute)} aria-label="Notifications">
          <Bell className="ui-button-icon" />
          {unreadCount > 0 && <span className="header-icon-button-dot" />}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Account menu">
              <UserAvatar name={currentUser.name} src={currentUser.avatarUrl} size="sm" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{currentUser.name}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate(profileRoute)}>
              <UserIcon className="ui-dropdown-item-icon" />
              My Profile
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => navigate(settingsRoute)}>
              <Settings className="ui-dropdown-item-icon" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="danger" onSelect={handleLogout}>
              <LogOut className="ui-dropdown-item-icon" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
