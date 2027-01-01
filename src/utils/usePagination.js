import { useEffect, useMemo, useRef, useState } from 'react'

// Shared client-side pagination for admin tables. Clamps the current page
// down automatically when a filter shrinks the dataset below the current
// page's range, rather than requiring every caller to reset page state
// itself whenever its filtered array changes.
//
// `resetKey` is an optional extra signal for "the user changed filters/search
// /selection, start over at page 1" - distinct from the dataset merely
// shrinking or growing under the same filter (which the clamp above already
// handles). Pass a value that changes whenever a caller's filter criteria
// changes, e.g. `${search}|${roleFilter}|${statusFilter}`.
export function usePagination(items, initialPageSize = 10, resetKey) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const prevResetKey = useRef(resetKey)

  useEffect(() => {
    if (resetKey === undefined) return
    if (prevResetKey.current !== resetKey) {
      prevResetKey.current = resetKey
      setPage(1)
    }
  }, [resetKey])

  const totalItems = items.length
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(page, pageCount)

  const pageItems = useMemo(
    () => items.slice((safePage - 1) * pageSize, safePage * pageSize),
    [items, safePage, pageSize],
  )

  function changePageSize(size) {
    setPageSize(size)
    setPage(1)
  }

  return { page: safePage, pageSize, pageCount, totalItems, pageItems, setPage, setPageSize: changePageSize }
}
