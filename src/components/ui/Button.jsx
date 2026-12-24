import { forwardRef } from 'react'
import { cn } from '@/utils/cn'

const VARIANT_CLASS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  white: 'btn-white',
}

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'default', fullWidth = false, className, icon, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        'btn',
        VARIANT_CLASS[variant],
        size === 'sm' && 'btn-sm',
        size === 'icon' && 'btn-icon',
        fullWidth && 'btn-full',
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
})
