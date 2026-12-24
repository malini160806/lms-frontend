export type Role = 'student' | 'faculty' | 'admin' | 'superadmin'

export type Theme = 'light' | 'dark'

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type SortDirection = 'asc' | 'desc'

export interface SortParams<T extends string = string> {
  field: T
  direction: SortDirection
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard'

export type ApprovalStatus = 'draft' | 'pending' | 'approved' | 'rejected'

export type EntityStatus = 'active' | 'inactive' | 'archived'
