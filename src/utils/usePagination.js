import { useMemo, useState } from 'react'

// Shared client-side pagination for admin tables. Clamps the current page
// down automatically when a filter shrinks the dataset below the current
// page's range, rather than requiring every caller to reset page state
// itself whenever its filtered array changes.
export function usePagination(items, initialPageSize = 10) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)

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
