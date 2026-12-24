import { Outlet } from 'react-router-dom'
import { useThemeSync } from '@/hooks/useThemeSync'

export function ReaderLayout() {
  useThemeSync()
  return (
    <div className="reader-shell">
      <Outlet />
    </div>
  )
}
