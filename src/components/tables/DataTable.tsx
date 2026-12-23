import type { ReactNode } from 'react'
import { useState } from 'react'
import { EmptyState } from '@/components/common/EmptyState'
import { Pagination } from '@/components/ui/pagination'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export interface DataTableColumn<T> {
  key: string
  header: string
  cell: (row: T) => ReactNode
  headClassName?: string
  cellClassName?: string
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  pageSize?: number
  emptyTitle?: string
  emptyDescription?: string
  toolbar?: ReactNode
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  pageSize = 10,
  emptyTitle = 'No records found',
  emptyDescription,
  toolbar,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const pageRows = rows.slice(start, start + pageSize)

  return (
    <TableContainer>
      {toolbar && <div className="table-toolbar">{toolbar}</div>}
      {rows.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column.key} className={column.headClassName}>
                    {column.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((row) => (
                <TableRow key={getRowId(row)}>
                  {columns.map((column) => (
                    <TableCell key={column.key} className={column.cellClassName}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="pagination-bar">
            <span className="pagination-info">
              Showing {start + 1}-{Math.min(start + pageSize, rows.length)} of {rows.length}
            </span>
            <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </>
      )}
    </TableContainer>
  )
}
