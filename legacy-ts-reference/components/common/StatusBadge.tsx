import { cn } from '@/utils/cn'

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span className={cn('status-badge', className)} data-status={status}>
      {status.replace(/-/g, ' ')}
    </span>
  )
}

export function DifficultyBadge({ difficulty, className }: { difficulty: 'easy' | 'medium' | 'hard'; className?: string }) {
  return (
    <span className={cn('difficulty-badge', className)} data-difficulty={difficulty}>
      {difficulty}
    </span>
  )
}
