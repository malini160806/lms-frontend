import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/utils/cn'

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <div className={cn('input-with-icon', className)}>
      <span className="input-with-icon-glyph">
        <Search className="ui-button-icon" />
      </span>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {value && (
        <button type="button" className="input-trailing-button" onClick={() => onChange('')} aria-label="Clear search">
          <X className="ui-button-icon" />
        </button>
      )}
    </div>
  )
}
