import * as React from 'react'
import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { cn } from '@/utils/cn'

export const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> & { size?: 'sm' | 'md' | 'lg' | 'xl' }
>(({ className, size = 'md', ...props }, ref) => (
  <AvatarPrimitive.Root ref={ref} data-size={size === 'md' ? undefined : size} className={cn('user-avatar', className)} {...props} />
))
Avatar.displayName = 'Avatar'

export const AvatarImage = AvatarPrimitive.Image

export const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => <AvatarPrimitive.Fallback ref={ref} className={cn(className)} {...props} />)
AvatarFallback.displayName = 'AvatarFallback'
