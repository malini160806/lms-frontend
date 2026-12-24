import * as React from 'react'
import * as ProgressPrimitive from '@radix-ui/react-progress'
import { cn } from '@/utils/cn'

export interface ProgressProps extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  tone?: 'default' | 'success' | 'warning' | 'danger'
}

export const Progress = React.forwardRef<React.ElementRef<typeof ProgressPrimitive.Root>, ProgressProps>(
  ({ className, value, tone = 'default', ...props }, ref) => (
    <ProgressPrimitive.Root ref={ref} className={cn('progress-bar-track', className)} {...props}>
      <ProgressPrimitive.Indicator
        className="progress-bar-fill"
        data-tone={tone === 'default' ? undefined : tone}
        style={{ width: `${value ?? 0}%` }}
      />
    </ProgressPrimitive.Root>
  ),
)
Progress.displayName = 'Progress'
