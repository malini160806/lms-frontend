import { Checkbox } from '@/components/ui/checkbox'

export function CheckboxList<T>({
  items,
  getId,
  getLabel,
  selectedIds,
  onToggle,
  emptyMessage = 'No options available',
}: {
  items: T[]
  getId: (item: T) => string
  getLabel: (item: T) => string
  selectedIds: string[]
  onToggle: (id: string) => void
  emptyMessage?: string
}) {
  if (items.length === 0) {
    return <p className="checkbox-list-empty">{emptyMessage}</p>
  }

  return (
    <div className="checkbox-list">
      {items.map((item) => {
        const id = getId(item)
        return (
          <label key={id} className="checkbox-row">
            <Checkbox checked={selectedIds.includes(id)} onCheckedChange={() => onToggle(id)} />
            <span className="text-body">{getLabel(item)}</span>
          </label>
        )
      })}
    </div>
  )
}
