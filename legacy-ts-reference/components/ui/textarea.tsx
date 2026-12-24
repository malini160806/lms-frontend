import * as React from 'react'
import { cn } from '@/utils/cn'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, ...props }, ref) => (
    <textarea ref={ref} className={cn('ui-textarea', className)} data-invalid={invalid ? 'true' : undefined} {...props} />
  ),
)
Textarea.displayName = 'Textarea'
