import { cn } from '@/utils/cn'

function initialsOf(name = '') {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function Avatar({ name, size = 'md', className }) {
  return (
    <div className={cn('avatar', `avatar--${size}`, className)} aria-hidden="true">
      {initialsOf(name)}
    </div>
  )
}
