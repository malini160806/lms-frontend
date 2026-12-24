import { Outlet } from 'react-router-dom'
import { useThemeSync } from '@/hooks/useThemeSync'

export function ExaminationLayout() {
  useThemeSync()
  return (
    <div className="exam-shell">
      <Outlet />
    </div>
  )
}
