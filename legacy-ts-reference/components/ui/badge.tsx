import * as React from 'react'
import { cn } from '@/utils/cn'

export type BadgeTone = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'brand'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(({ className, tone = 'default', ...props }, ref) => (
  <span ref={ref} className={cn('ui-badge', className)} data-tone={tone === 'default' ? undefined : tone} {...props} />
))
Badge.displayName = 'Badge'
