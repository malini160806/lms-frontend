import { Construction } from 'lucide-react'

// Placeholder for screens not yet implemented in this build phase - see
// FRONTEND_PROGRESS.md for what remains. Keeps every route in the spec
// navigable end-to-end while the remaining phases are built out.
export function ComingSoon({ title }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Construction size={24} strokeWidth={1.75} />
      </div>
      <h2 className="heading-sm">{title}</h2>
      <p className="text-secondary">This screen is scheduled in a later build phase.</p>
    </div>
  )
}
