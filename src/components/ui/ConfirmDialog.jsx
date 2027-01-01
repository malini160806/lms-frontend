import { Button } from './Button'
import { useDismissableOverlay } from '@/utils/useDismissableOverlay'

// Shared confirmation dialog for destructive actions (delete, void, remove…)
// so every admin/student page asks before an irreversible mock-state change
// instead of each page inventing its own modal-overlay/modal-content markup.
export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  const containerRef = useDismissableOverlay(open, onCancel)
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        ref={containerRef}
        className="modal-content modal-content--sm stack stack-md"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-dialog-title" className="heading-sm">{title}</h3>
        {description && <p className="text-secondary">{description}</p>}
        <div className="row row-gap-md row-end">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}
