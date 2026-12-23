import * as React from 'react'
import { cn } from '@/utils/cn'

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { padding?: 'default' | 'sm'; interactive?: boolean }>(
  ({ className, padding = 'default', interactive, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('ui-card', className)}
      data-padding={padding === 'sm' ? 'sm' : undefined}
      data-interactive={interactive ? 'true' : undefined}
      {...props}
    />
  ),
)
Card.displayName = 'Card'

export const CardHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('card-header', className)} {...props} />
)
export const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn('card-title', className)} {...props} />
)
export const CardSubtitle = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn('card-subtitle', className)} {...props} />
)
export const CardFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('card-footer', className)} {...props} />
)
