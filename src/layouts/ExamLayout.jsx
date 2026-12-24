import { Outlet } from 'react-router-dom'

// Dedicated distraction-free examination shell - no icon rail, sidebar or bottom nav.
export default function ExamLayout() {
  return (
    <div className="exam-shell">
      <Outlet />
    </div>
  )
}
