import { ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface FilterOption {
  value: string
  label: string
}

export function FilterDropdown({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: FilterOption[]
  value: string
  onChange: (value: string) => void
}) {
  const active = options.find((o) => o.value === value)
  const isActive = Boolean(value) && value !== 'all'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="filter-dropdown-trigger" data-active={isActive ? 'true' : undefined}>
          {active ? active.label : label}
          <ChevronDown className="ui-button-icon" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {options.map((opt) => (
          <DropdownMenuItem key={opt.value} onSelect={() => onChange(opt.value)}>
            {opt.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
