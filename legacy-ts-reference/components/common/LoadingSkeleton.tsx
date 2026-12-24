import { Skeleton } from '@/components/ui/skeleton'

export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid-responsive-3">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="skeleton-card" />
      ))}
    </div>
  )
}

export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="form-section">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="skeleton-text-line" />
      ))}
    </div>
  )
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="form-section">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="skeleton-text-line" />
      ))}
    </div>
  )
}

export function DashboardStatSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid-responsive-4">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="skeleton-card" />
      ))}
    </div>
  )
}
