import { Outlet } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { useThemeSync } from '@/hooks/useThemeSync'

export function AuthLayout() {
  useThemeSync()
  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <Outlet />
      </div>
      <div className="auth-panel-showcase">
        <div className="auth-showcase-content">
          <div className="auth-brand-row">
            <div className="sidebar-brand-logo">
              <GraduationCap className="ui-button-icon" />
            </div>
            <strong className="text-section-title">C³ One Platform</strong>
          </div>
          <h2 className="auth-showcase-title">Master GATE, TNPSC AE & TRB Civil Engineering</h2>
          <p className="auth-showcase-text">
            Structured notes, extensive practice questions and full-length mock tests designed by experienced faculty
            to help you crack your target competitive examination.
          </p>
          <div className="auth-showcase-stats">
            <div className="auth-showcase-stat">
              <strong>30+</strong>
              <span>Active Students</span>
            </div>
            <div className="auth-showcase-stat">
              <strong>100+</strong>
              <span>Practice Questions</span>
            </div>
            <div className="auth-showcase-stat">
              <strong>10+</strong>
              <span>Mock Tests</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
