import { useEffect, useRef } from 'react'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Shared keyboard/focus behaviour for any modal-like overlay (confirm
// dialogs, form modals, drawers rendered via .modal-overlay/.sheet-content):
// - Escape closes it.
// - Focus moves into it on open and is trapped there while open (Tab/
//   Shift+Tab wrap within its own focusable elements, never escaping to the
//   page behind it).
// - Focus returns to whatever element had it before the overlay opened.
// - Background page scroll is locked for the duration (body.no-scroll).
// Attach the returned ref to the overlay's own content container (the
// .modal-content/.sheet-content box, not the .modal-overlay backdrop).
export function useDismissableOverlay(open, onClose) {
  const containerRef = useRef(null)
  const previouslyFocused = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    previouslyFocused.current = document.activeElement
    const container = containerRef.current
    container?.querySelector(FOCUSABLE_SELECTOR)?.focus()

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab' || !container) return
      const items = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.classList.add('no-scroll')
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('no-scroll')
      previouslyFocused.current?.focus?.()
    }
  }, [open, onClose])

  return containerRef
}
